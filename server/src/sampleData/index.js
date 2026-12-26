// Adds and removes the sample data. Used by "npm run seed" on your computer
// and by the Admin's Sample data panel on a live site.
//
// Every record made here has isDemo: true, and only those are ever removed.
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';
import Announcement from '../models/Announcement.js';
import Application from '../models/Application.js';
import Company from '../models/Company.js';
import Drive from '../models/Drive.js';
import User from '../models/User.js';
import { checkEligibility } from '../utils/eligibility.js';
import { ANNOUNCEMENTS, COMPANIES, DEPARTMENT_MIX, DRIVES, FIRST_NAMES, LAST_NAMES } from './lists.js';

const daysFromNow = (days, hour = 17) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

// Random-looking numbers that are the same on every run
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

export async function clearSampleData() {
  const [users, drives] = await Promise.all([
    User.find({ isDemo: true }).distinct('_id'),
    Drive.find({ isDemo: true }).distinct('_id'),
  ]);

  // An application goes too if its student or drive is about to disappear
  await Application.deleteMany({ $or: [{ isDemo: true }, { student: { $in: users } }, { drive: { $in: drives } }] });
  await Announcement.deleteMany({ isDemo: true });
  await Drive.deleteMany({ isDemo: true });
  await User.deleteMany({ isDemo: true });

  // Keep a sample company if one of your own drives uses it
  await Company.deleteMany({ isDemo: true, _id: { $nin: await Drive.distinct('company') } });
}

function buildStudents(random, finalYear) {
  const students = [];
  const usedNames = new Set();
  const between = (low, high) => low + random() * (high - low);
  const pick = (list) => list[Math.floor(random() * list.length)];

  // The next batch is small, because few of them have registered yet
  for (const [batch, share] of [[-1, 1], [0, 1], [1, 0.3]]) {
    for (const [department, size, skills] of DEPARTMENT_MIX) {
      for (let i = 0; i < Math.round(size * share); i += 1) {
        let name;
        do name = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
        while (usedNames.has(name));
        usedNames.add(name);

        // The average of three numbers gathers around the middle, like real marks
        const cgpa = Number(((between(5.6, 9.6) + between(5.6, 9.6) + between(5.6, 9.6)) / 3).toFixed(2));
        const school = (extra) => Number(Math.min(97, cgpa * 7 + between(18, 30) + extra).toFixed(1));
        students.push({
          name,
          email: `${name.toLowerCase().replace(' ', '.')}@student.example.com`,
          role: 'student',
          isDemo: true,
          profile: {
            prn: `SAMPLE${finalYear + batch}${String(students.length + 1).padStart(3, '0')}`,
            phone: '9000000000',
            department,
            graduationYear: finalYear + batch,
            cgpa,
            activeBacklogs: cgpa < 6.8 && random() < 0.5 ? 1 + Math.floor(random() * 2) : 0,
            tenthPercent: school(3),
            twelfthPercent: school(-3),
            skills: skills.filter(() => random() < 0.6),
          },
        });
      }
    }
  }
  return students;
}

// Decides who applied to a drive and how far each student got
function buildApplications(random, drive, info, students, offers) {
  const candidates = students
    .filter((student) => checkEligibility(student.profile, drive.eligibility).eligible)
    // A placed student applies again only for a clearly better package
    .filter((student) => info.lpa >= (offers.get(String(student._id)) || 0) * 1.5)
    .filter(() => random() < 0.8)
    .map((student) => ({ student, score: student.profile.cgpa + random() * 2.5 }))
    .sort((a, b) => b.score - a.score);

  return candidates.map(({ student }, rank) => {
    const top = Math.ceil(candidates.length / 3);
    let statuses = ['Applied'];
    if (info.offers) {
      if (rank < info.offers) {
        statuses = ['Applied', 'Shortlisted', 'Selected'];
        offers.set(String(student._id), info.lpa);
      } else {
        statuses = rank < info.offers * 2 ? ['Applied', 'Shortlisted', 'Rejected'] : ['Applied', 'Rejected'];
      }
    } else if (info.stage === 'shortlist' && rank < top) {
      statuses = ['Applied', 'Shortlisted'];
    }

    // Finished drives: applied before the deadline, results after it. Open drives: the last few days.
    const start = info.offers ? info.deadline - 2 - Math.floor(random() * 6) : -3 - Math.floor(random() * 5);
    const history = statuses.map((status, step) => ({
      status,
      changedAt: daysFromNow(step === 0 ? start : info.offers ? info.deadline + step * 4 : -1, 11 + step),
    }));
    return {
      student: student._id,
      drive: drive._id,
      status: statuses.at(-1),
      history,
      isDemo: true,
      createdAt: history[0].changedAt,
      updatedAt: history.at(-1).changedAt,
    };
  });
}

// demoPassword: also creates the three demo logins, for your own computer only.
// Without it nobody can log in as a sample student, until an Admin edits that
// student and sets a password.
export async function loadSampleData({ author, demoPassword } = {}) {
  await clearSampleData();
  try {
    return await addSampleData(author, demoPassword);
  } catch (error) {
    await clearSampleData(); // never leave half of it behind
    throw error;
  }
}

async function addSampleData(author, demoPassword) {
  const random = createRandom(2027);
  const today = new Date();
  const finalYear = today.getMonth() >= 6 ? today.getFullYear() + 1 : today.getFullYear();
  const passwordHash = await bcrypt.hash(demoPassword || randomBytes(32).toString('hex'), 10);

  const accounts = buildStudents(random, finalYear);
  if (demoPassword) {
    const demo = accounts.find((s) => s.profile.graduationYear === finalYear && s.profile.department === 'Computer Engineering');
    Object.assign(demo, { name: 'Demo Student', email: 'student@aissms.demo' });
    Object.assign(demo.profile, { cgpa: 8.6, activeBacklogs: 0 });
    accounts.push(
      { name: 'Demo Admin', email: 'admin@aissms.demo', role: 'admin', isDemo: true },
      { name: 'Demo TPO', email: 'tpo@aissms.demo', role: 'tpo', isDemo: true }
    );
  }
  const users = await User.insertMany(accounts.map((account) => ({ ...account, passwordHash })));
  const students = users.filter((user) => user.role === 'student');

  const companies = {};
  for (const [key, [name, industry, location, description]] of Object.entries(COMPANIES)) {
    // A company of your own with the same name is used as it is
    companies[key] =
      (await Company.findOne({ name })) ||
      (await Company.create({
        name,
        industry,
        location,
        description,
        hrName: 'Sample contact',
        hrEmail: `hr.${key}@example.com`,
        isDemo: true,
      }));
  }

  const offers = new Map();
  const applications = [];
  for (const info of DRIVES) {
    const companyName = companies[info.company].name;
    const drive = await Drive.create({
      company: companies[info.company]._id,
      title: info.title,
      description:
        `${companyName} is hiring for the role of ${info.title}.\n\n` +
        'You will work with an experienced team, complete a training period and then take charge of your own tasks.\n\n' +
        'Selection process: aptitude test, technical interview, HR interview.\n\nThis is a sample drive.',
      jobType: info.jobType || 'Full-time',
      location: companies[info.company].location,
      packageLpa: info.lpa,
      eligibility: {
        minCgpa: info.cgpa,
        maxBacklogs: info.backlogs,
        departments: info.departments,
        graduationYears: [finalYear + info.batch],
      },
      deadline: daysFromNow(info.deadline),
      driveDate: daysFromNow(info.deadline + 4, 10),
      status: info.offers ? 'Closed' : 'Open',
      isDemo: true,
    });
    applications.push(...buildApplications(random, drive, info, students, offers));
  }
  await Application.insertMany(applications, { timestamps: false });

  const writer = author || users.find((user) => user.role === 'admin')?._id;
  await Announcement.insertMany(
    ANNOUNCEMENTS.map(([title, message, audience, daysAgo]) => ({
      title,
      message,
      audience,
      author: writer,
      isDemo: true,
      createdAt: daysFromNow(-daysAgo, 10),
      updatedAt: daysFromNow(-daysAgo, 10),
    })),
    { timestamps: false }
  );

  return countSampleData();
}

export async function countSampleData() {
  const filter = { isDemo: true };
  const [students, companies, drives, applications, announcements] = await Promise.all([
    User.countDocuments({ ...filter, role: 'student' }),
    Company.countDocuments(filter),
    Drive.countDocuments(filter),
    Application.countDocuments(filter),
    Announcement.countDocuments(filter),
  ]);
  return { students, companies, drives, applications, announcements };
}
