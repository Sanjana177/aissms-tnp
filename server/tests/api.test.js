// Runs the real API against a separate MongoDB database, which is emptied first.
// Set MONGO_URI_TEST to use another one.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';

process.env.MONGO_URI = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/aissms_tnp_test';
process.env.JWT_SECRET = 'a-secret-that-is-only-used-by-the-tests';
process.env.NODE_ENV = 'test';

const { default: app } = await import('../src/app.js');
const { connectDB } = await import('../src/config/db.js');
const { default: User } = await import('../src/models/User.js');

let server;
let base;
const tokens = {};
const ids = {};

async function call(method, path, { as, body } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(as && { Authorization: `Bearer ${tokens[as] || as}` }),
    },
    ...(body && { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  assert.ok(!text.includes('passwordHash') && !text.includes('$2b$'), `${path} leaked a password hash`);
  return { status: response.status, data: JSON.parse(text) };
}

const studentData = (n, extra = {}) => ({
  name: `Student ${n}`,
  email: `student${n}@test.local`,
  password: 'Passw0rd1',
  prn: `TEST${1000 + n}`,
  phone: '9876543210',
  department: 'Computer Engineering',
  graduationYear: 2027,
  ...extra,
});

const driveData = (extra = {}) => ({
  company: ids.company,
  title: 'Engineer',
  description: 'Build things.',
  jobType: 'Full-time',
  location: 'Pune',
  packageLpa: 6.5,
  eligibility: { minCgpa: 7, maxBacklogs: 0, departments: ['Computer Engineering'], graduationYears: [2027] },
  deadline: new Date(Date.now() + 86400000).toISOString(),
  driveDate: '',
  status: 'Open',
  ...extra,
});

const profileData = (extra = {}) => {
  const { email, password, prn, ...profile } = studentData(1);
  return { ...profile, cgpa: 8, activeBacklogs: 0, ...extra };
};

before(async () => {
  await connectDB();
  assert.match(mongoose.connection.name, /test/, 'Refusing to empty a database without "test" in its name');
  await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));

  const admin = new User({ name: 'Admin', email: 'admin@test.local', role: 'admin' });
  await admin.setPassword('Passw0rd1');
  await admin.save();

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
});

test('login accepts only the right password', async () => {
  const ok = await call('POST', '/auth/login', { body: { email: 'ADMIN@test.local', password: 'Passw0rd1' } });
  assert.equal(ok.status, 200);
  tokens.admin = ok.data.token;

  const bad = await call('POST', '/auth/login', { body: { email: 'admin@test.local', password: 'wrong' } });
  assert.equal(bad.status, 401);
  const injected = await call('POST', '/auth/login', { body: { email: { $gt: '' }, password: { $gt: '' } } });
  assert.equal(injected.status, 400);
});

test('registration creates a student, whatever role is sent', async () => {
  const { status, data } = await call('POST', '/auth/register', { body: studentData(1, { role: 'admin', cgpa: 10 }) });
  assert.equal(status, 201);
  assert.equal(data.user.role, 'student');
  assert.equal(data.user.profile.cgpa, null);
  tokens.student = data.token;
  ids.student = data.user._id;

  assert.equal((await call('POST', '/auth/register', { body: studentData(1) })).status, 409);
  const samePrn = await call('POST', '/auth/register', { body: studentData(2, { prn: 'test1001' }) });
  assert.equal(samePrn.status, 409);
  assert.match(samePrn.data.message, /PRN/);
  const weak = await call('POST', '/auth/register', { body: studentData(3, { password: 'short', phone: '12' }) });
  assert.equal(weak.status, 400);
  assert.ok(weak.data.errors.password && weak.data.errors.phone);
});

test('admin manages TPO accounts', async () => {
  const body = { name: 'Tpo', email: 'tpo@test.local', password: 'Passw0rd1' };
  assert.equal((await call('POST', '/tpos', { as: 'admin', body })).status, 201);
  tokens.tpo = (await call('POST', '/auth/login', { body })).data.token;
  assert.ok(tokens.tpo);
});

test('each role reaches only its own routes', async () => {
  const id = ids.student;
  const denied = [
    ['student', 'GET', '/students'],
    ['student', 'GET', `/students/${id}`],
    ['student', 'GET', '/tpos'],
    ['student', 'GET', '/companies'],
    ['student', 'POST', '/drives'],
    ['student', 'GET', '/applications'],
    ['student', 'PATCH', `/applications/${id}/status`],
    ['student', 'POST', '/announcements'],
    ['student', 'GET', '/stats/overview'],
    ['student', 'GET', '/stats/placements'],
    ['tpo', 'GET', '/tpos'],
    ['tpo', 'POST', '/tpos'],
    ['tpo', 'POST', '/students'],
    ['tpo', 'PUT', `/students/${id}`],
    ['tpo', 'DELETE', `/students/${id}`],
    ['tpo', 'DELETE', `/companies/${id}`],
    ['tpo', 'DELETE', `/drives/${id}`],
    ['tpo', 'POST', '/applications'],
    ['admin', 'PUT', '/students/me'],
  ];
  for (const [role, method, path] of denied) {
    assert.equal((await call(method, path, { as: role, body: method === 'GET' ? undefined : {} })).status, 403, `${role} ${method} ${path}`);
  }
  assert.equal((await call('GET', '/students')).status, 401);
  assert.equal((await call('GET', '/students', { as: 'not.a.token' })).status, 401);
});

test('companies: create, edit, refuse duplicates and bad links', async () => {
  const body = { name: 'Acme', industry: 'IT', location: 'Pune', website: '', hrEmail: 'hr@acme.test', hrName: 'H', hrPhone: '1' };
  const created = await call('POST', '/companies', { as: 'tpo', body });
  assert.equal(created.status, 201);
  ids.company = created.data.company._id;
  assert.equal((await call('POST', '/companies', { as: 'tpo', body })).status, 409);
  const script = await call('PUT', `/companies/${ids.company}`, { as: 'tpo', body: { ...body, website: 'javascript:alert(1)' } });
  assert.equal(script.status, 400);
  const edited = await call('PUT', `/companies/${ids.company}`, { as: 'tpo', body: { ...body, location: 'Mumbai' } });
  assert.equal(edited.data.company.location, 'Mumbai');
});

test('drives: validation, creation and editing', async () => {
  const past = new Date(Date.now() - 1000).toISOString();
  assert.equal((await call('POST', '/drives', { as: 'tpo', body: driveData({ deadline: past }) })).status, 400);
  const bad = await call('POST', '/drives', { as: 'tpo', body: driveData({ packageLpa: -1, eligibility: {} }) });
  assert.ok(bad.data.errors.packageLpa && bad.data.errors['eligibility.departments']);

  const created = await call('POST', '/drives', { as: 'tpo', body: driveData() });
  assert.equal(created.status, 201);
  assert.deepEqual(created.data.drive.eligibility.graduationYears, [2027]);
  ids.drive = created.data.drive._id;
  const edited = await call('PUT', `/drives/${ids.drive}`, { as: 'tpo', body: driveData({ title: 'Senior Engineer' }) });
  assert.equal(edited.data.drive.title, 'Senior Engineer');
});

test('eligibility checks CGPA, backlogs, department and year', async () => {
  const attempt = async (profile) => {
    const saved = await call('PUT', '/students/me', { as: 'student', body: profileData(profile) });
    assert.equal(saved.status, 200);
    return call('POST', '/applications', { as: 'student', body: { driveId: ids.drive } });
  };
  for (const [change, reason] of [
    [{ cgpa: null }, /Add your CGPA/],
    [{ cgpa: 6.99 }, /CGPA 7/],
    [{ activeBacklogs: 1 }, /backlogs/],
    [{ department: 'Civil Engineering' }, /Civil/],
    [{ graduationYear: 2028 }, /2027 batch/],
  ]) {
    const { status, data } = await attempt(change);
    assert.equal(status, 403);
    assert.match(data.message, reason);
  }

  // Exactly at the limit is eligible. Two requests at once give one application.
  await call('PUT', '/students/me', { as: 'student', body: profileData({ cgpa: 7 }) });
  const both = await Promise.all([1, 2].map(() => call('POST', '/applications', { as: 'student', body: { driveId: ids.drive } })));
  assert.deepEqual(both.map((r) => r.status).sort(), [201, 409]);
});

test('students cannot change their email, PRN or status', async () => {
  const body = profileData({ email: 'new@test.local', prn: 'HACK0001', role: 'admin', isActive: false });
  const { data } = await call('PUT', '/students/me', { as: 'student', body });
  assert.equal(data.user.email, 'student1@test.local');
  assert.equal(data.user.profile.prn, 'TEST1001');
  assert.equal(data.user.role, 'student');
  assert.equal(data.user.isActive, true);
});

test('optional profile fields can be filled and cleared', async () => {
  const filled = profileData({ tenthPercent: 88.5, skills: ['Java'], resumeUrl: 'https://example.com/cv.pdf' });
  let { data } = await call('PUT', '/students/me', { as: 'student', body: filled });
  assert.equal(data.user.profile.tenthPercent, 88.5);
  ({ data } = await call('PUT', '/students/me', {
    as: 'student',
    body: { ...filled, tenthPercent: null, skills: [], resumeUrl: '' },
  }));
  assert.equal(data.user.profile.tenthPercent, null);
  assert.deepEqual(data.user.profile.skills, []);
  assert.equal(data.user.profile.resumeUrl, '');
});

test('status updates reach the student, their history and the statistics', async () => {
  const list = await call('GET', '/applications?search=TEST1001', { as: 'tpo' });
  assert.equal(list.data.total, 1);
  const id = list.data.items[0]._id;

  assert.equal((await call('GET', '/public/stats')).data.summary.offers, 0);
  await call('PATCH', `/applications/${id}/status`, { as: 'tpo', body: { status: 'Shortlisted' } });
  await call('PATCH', `/applications/${id}/status`, { as: 'tpo', body: { status: 'Selected' } });
  assert.equal((await call('PATCH', `/applications/${id}/status`, { as: 'tpo', body: { status: 'Hired' } })).status, 400);

  const mine = (await call('GET', '/applications/mine', { as: 'student' })).data.items[0];
  assert.equal(mine.status, 'Selected');
  assert.deepEqual(mine.history.map((h) => h.status), ['Applied', 'Shortlisted', 'Selected']);
  assert.equal(mine.drive.company.hrEmail, undefined);

  const { summary } = (await call('GET', '/public/stats?graduationYear=2027')).data;
  assert.deepEqual(summary, { students: 1, placed: 1, placementRate: 100, offers: 1, highestLpa: 6.5, averageLpa: 6.5 });
  assert.equal((await call('GET', '/public/stats?graduationYear=2030')).data.summary.students, 0);
});

test('public answers contain no student or HR details', async () => {
  for (const path of ['/public/home', '/public/stats', '/public/companies']) {
    const text = JSON.stringify((await call('GET', path)).data);
    assert.ok(!/Student 1|TEST1001|hr@acme/.test(text), path);
  }
});

test('closed drives refuse applications, and used records cannot be deleted', async () => {
  await call('PATCH', `/drives/${ids.drive}/status`, { as: 'tpo', body: { status: 'Closed' } });
  const other = await call('POST', '/auth/register', { body: studentData(5) });
  tokens.other = other.data.token;
  await call('PUT', '/students/me', { as: 'other', body: profileData({ cgpa: 9 }) });
  assert.equal((await call('POST', '/applications', { as: 'other', body: { driveId: ids.drive } })).status, 400);

  assert.equal((await call('DELETE', `/drives/${ids.drive}`, { as: 'admin' })).status, 409);
  assert.equal((await call('DELETE', `/companies/${ids.company}`, { as: 'admin' })).status, 409);
});

test('announcements reach the intended audience', async () => {
  for (const audience of ['everyone', 'students', 'tpo']) {
    const body = { title: `For ${audience}`, message: 'Hello', audience };
    const { data } = await call('POST', '/announcements', { as: 'admin', body });
    ids[audience] = data.announcement._id;
  }
  const titles = async (as) => (await call('GET', '/announcements', { as })).data.items.map((a) => a.title).sort();
  assert.deepEqual(await titles('student'), ['For everyone', 'For students']);
  assert.equal((await titles('tpo')).length, 3);
  assert.deepEqual((await call('GET', '/public/home')).data.announcements.map((a) => a.title), ['For everyone']);

  assert.equal((await call('DELETE', `/announcements/${ids.tpo}`, { as: 'tpo' })).status, 403);
  assert.equal((await call('DELETE', `/announcements/${ids.tpo}`, { as: 'admin' })).status, 200);
});

test('admin edits, deactivates and deletes a student', async () => {
  const { password, ...body } = studentData(1, { name: 'Renamed', cgpa: 8, isActive: false });
  assert.equal((await call('PUT', `/students/${ids.student}`, { as: 'admin', body })).data.student.name, 'Renamed');
  assert.equal((await call('GET', '/auth/me', { as: 'student' })).status, 401);
  assert.equal((await call('POST', '/auth/login', { body: { email: body.email, password } })).status, 403);

  assert.equal((await call('DELETE', `/students/${ids.student}`, { as: 'admin' })).status, 200);
  assert.equal((await call('GET', '/applications', { as: 'admin' })).data.total, 0);
  assert.equal((await call('DELETE', `/drives/${ids.drive}`, { as: 'admin' })).status, 200);
  assert.equal((await call('DELETE', `/companies/${ids.company}`, { as: 'admin' })).status, 200);
});

test('sample data: admin only, keeps real records, blocked once real drives exist', async () => {
  const real = (await call('POST', '/auth/register', { body: studentData(9) })).data.user._id;
  assert.equal((await call('POST', '/sample-data', { as: 'tpo' })).status, 403);
  assert.equal((await call('GET', '/sample-data')).status, 401);

  const loaded = await call('POST', '/sample-data', { as: 'admin' });
  assert.equal(loaded.status, 201);
  assert.ok(loaded.data.count.students > 80 && loaded.data.count.drives > 15);
  const again = await call('POST', '/sample-data', { as: 'admin' });
  assert.deepEqual(again.data.count, loaded.data.count);

  const home = (await call('GET', '/public/home')).data;
  assert.equal(home.hasSampleData, true);
  assert.equal(home.hasDemoLogins, false);
  // Nobody can log in with the public demo password
  for (const email of ['admin@aissms.demo', 'student@aissms.demo']) {
    assert.equal((await call('POST', '/auth/login', { body: { email, password: 'Demo@123' } })).status, 401);
  }
  const sample = await User.findOne({ role: 'student', isDemo: true });
  const login = { email: sample.email, password: 'Demo@123' };
  assert.equal((await call('POST', '/auth/login', { body: login })).status, 401);

  const removed = await call('DELETE', '/sample-data', { as: 'admin' });
  assert.equal(removed.data.loaded, false);
  assert.equal((await call('GET', `/students/${real}`, { as: 'admin' })).status, 200);
  assert.equal((await call('GET', '/auth/me', { as: 'admin' })).status, 200);

  const company = await call('POST', '/companies', { as: 'admin', body: { name: 'Real Co', industry: 'IT', location: 'Pune' } });
  await call('POST', '/drives', { as: 'admin', body: driveData({ company: company.data.company._id }) });
  assert.equal((await call('POST', '/sample-data', { as: 'admin' })).status, 409);
});

test('unknown addresses, bad ids and broken JSON give clear errors', async () => {
  assert.equal((await call('GET', '/nothing')).status, 404);
  assert.equal((await call('GET', '/students/123', { as: 'admin' })).status, 400);
  const broken = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{oops',
  });
  assert.equal(broken.status, 400);
});
