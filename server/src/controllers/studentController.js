import Application from '../models/Application.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { getPaging, searchRegex, textParam } from '../utils/query.js';

async function findStudent(id) {
  const student = await User.findOne({ _id: id, role: 'student' });
  if (!student) throw new AppError(404, 'Student not found.');
  return student;
}

// Splits validated form data into account fields and profile fields
function applyStudentData(student, { name, email, isActive, password, ...profile }) {
  student.name = name;
  if (email) student.email = email;
  if (isActive !== undefined) student.isActive = isActive;
  student.profile = { ...student.profile?.toObject(), ...profile };
}

export async function listStudents(req, res) {
  const { page, limit, skip } = getPaging(req.query);
  const search = textParam(req.query.search);
  const department = textParam(req.query.department);
  const year = Number(textParam(req.query.graduationYear));

  const filter = { role: 'student' };
  if (search) {
    const regex = searchRegex(search);
    filter.$or = [{ name: regex }, { email: regex }, { 'profile.prn': regex }];
  }
  if (department) filter['profile.department'] = department;
  if (year) filter['profile.graduationYear'] = year;

  const [students, total] = await Promise.all([
    User.find(filter).sort({ name: 1, _id: 1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  // Mark which of these students have been selected in a drive
  const placedIds = await Application.distinct('student', {
    student: { $in: students.map((student) => student._id) },
    status: 'Selected',
  });
  const placed = new Set(placedIds.map(String));

  res.json({
    items: students.map((student) => ({ ...student.toJSON(), isPlaced: placed.has(String(student._id)) })),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
}

export async function getStudent(req, res) {
  const student = await findStudent(req.params.id);
  const applications = await Application.find({ student: student._id })
    .populate({ path: 'drive', select: 'title packageLpa company', populate: { path: 'company', select: 'name' } })
    .sort({ createdAt: -1 });
  res.json({ student, applications });
}

export async function createStudent(req, res) {
  const student = new User({ role: 'student' });
  applyStudentData(student, req.valid);
  await student.setPassword(req.valid.password);
  await student.save();
  res.status(201).json({ student });
}

export async function updateStudent(req, res) {
  const student = await findStudent(req.params.id);
  applyStudentData(student, req.valid);
  if (req.valid.password) await student.setPassword(req.valid.password);
  await student.save();
  res.json({ student });
}

export async function deleteStudent(req, res) {
  const student = await findStudent(req.params.id);
  await Application.deleteMany({ student: student._id });
  await student.deleteOne();
  res.json({ message: 'Student deleted.' });
}

// Students edit their own record. The rules for this route leave out email,
// PRN and account status, so only staff can change those.
export async function updateMyProfile(req, res) {
  applyStudentData(req.user, req.valid);
  await req.user.save();
  res.json({ user: req.user });
}
