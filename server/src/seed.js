// Fills MongoDB with demo data.
//   npm run seed         remove old demo data, then add it again
//   npm run seed:clear   only remove the demo data
//
// Every record made here has isDemo: true. Only those records are ever
// removed, so data that you enter yourself is safe.
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { DEPARTMENTS } from './config/constants.js';
import { env } from './config/env.js';
import Announcement from './models/Announcement.js';
import Application from './models/Application.js';
import Company from './models/Company.js';
import Drive from './models/Drive.js';
import User from './models/User.js';

const DEMO_PASSWORD = 'Demo@123';
const clearOnly = process.argv.includes('--clear');

const daysFromNow = (days, hour = 17) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

// The final-year batch graduates next summer
const now = new Date();
const BATCH = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();

const [AIML, CHEM, CIVIL, COMP, ELEC, ENTC, VLSI, MECH, , ROBO] = DEPARTMENTS;

async function clearDemoData() {
  const [demoUsers, demoDrives] = await Promise.all([
    User.find({ isDemo: true }).distinct('_id'),
    Drive.find({ isDemo: true }).distinct('_id'),
  ]);

  // Applications go too if their student or drive is about to disappear
  await Application.deleteMany({
    $or: [{ isDemo: true }, { student: { $in: demoUsers } }, { drive: { $in: demoDrives } }],
  });
  await Announcement.deleteMany({ isDemo: true });
  await Drive.deleteMany({ isDemo: true });
  await User.deleteMany({ isDemo: true });

  // Keep a demo company if one of your own drives uses it
  const inUse = await Drive.distinct('company');
  await Company.deleteMany({ isDemo: true, _id: { $nin: inUse } });
}

async function addUsers() {
  const accounts = [
    { name: 'Demo Admin', email: 'admin@aissms.demo', role: 'admin' },
    { name: 'Demo TPO', email: 'tpo@aissms.demo', role: 'tpo' },
  ];

  // name, email, department, years after BATCH, CGPA, backlogs, 10th %, 12th %, skills
  const students = [
    ['Demo Student', 'student@aissms.demo', COMP, 0, 8.4, 0, 91.2, 84.6, ['Java', 'React', 'SQL']],
    ['Aarav Kulkarni', 'aarav.kulkarni@aissms.demo', COMP, 0, 9.1, 0, 94.8, 90.2, ['Python', 'Node.js', 'MongoDB']],
    ['Sneha Jadhav', 'sneha.jadhav@aissms.demo', AIML, 0, 8.8, 0, 93.0, 88.4, ['Python', 'Machine Learning']],
    ['Rohan Deshmukh', 'rohan.deshmukh@aissms.demo', MECH, 0, 7.2, 1, 82.4, 74.0, ['SolidWorks', 'AutoCAD']],
    ['Isha Patil', 'isha.patil@aissms.demo', ENTC, 0, 8.1, 0, 89.6, 81.8, ['Embedded C', 'MATLAB']],
    ['Omkar Shinde', 'omkar.shinde@aissms.demo', CIVIL, 0, 7.6, 0, 80.2, 76.6, ['STAAD.Pro', 'AutoCAD']],
    ['Tanvi Joshi', 'tanvi.joshi@aissms.demo', ELEC, 0, 7.9, 0, 88.0, 79.4, ['PLC', 'MATLAB']],
    ['Aditya More', 'aditya.more@aissms.demo', COMP, 0, 6.4, 2, 74.6, 68.2, ['C++', 'HTML']],
    ['Pooja Gaikwad', 'pooja.gaikwad@aissms.demo', CHEM, 0, 8.0, 0, 87.4, 82.0, ['Aspen HYSYS', 'Excel']],
    ['Siddharth Pawar', 'siddharth.pawar@aissms.demo', ROBO, 0, 8.3, 0, 90.0, 83.6, ['ROS', 'Python']],
    ['Neha Bhosale', 'neha.bhosale@aissms.demo', AIML, 0, 7.4, 0, 85.8, 77.0, ['Python', 'SQL']],
    ['Kunal Chavan', 'kunal.chavan@aissms.demo', VLSI, 1, 7.8, 0, 86.2, 78.8, ['Verilog', 'C']],
    ['Rutuja Kale', 'rutuja.kale@aissms.demo', COMP, 1, 8.9, 0, 95.4, 91.0, ['Java', 'Spring Boot']],
    ['Yash Salunkhe', 'yash.salunkhe@aissms.demo', MECH, 1, 6.9, 1, 79.0, 71.4, ['CATIA', 'ANSYS']],
  ].map(([name, email, department, offset, cgpa, activeBacklogs, tenthPercent, twelfthPercent, skills], index) => ({
    name,
    email,
    role: 'student',
    profile: {
      prn: `DEMO${String(index + 1).padStart(4, '0')}`,
      phone: `90000000${String(index + 1).padStart(2, '0')}`,
      department,
      graduationYear: BATCH + offset,
      cgpa,
      activeBacklogs,
      tenthPercent,
      twelfthPercent,
      skills,
    },
  }));

  const byEmail = {};
  for (const data of [...accounts, ...students]) {
    const user = new User({ ...data, isDemo: true });
    await user.setPassword(DEMO_PASSWORD);
    await user.save();
    byEmail[data.email.split('@')[0]] = user;
  }
  return byEmail;
}

// All of these companies are invented
async function addCompanies() {
  const companies = [
    ['Sahyadri Softworks', 'Software Services', 'Hinjawadi, Pune', 'Builds web and mobile products for banks and retailers.'],
    ['Deccan Data Labs', 'Data and Analytics', 'Kharadi, Pune', 'Data engineering and machine learning for logistics firms.'],
    ['Mula Motion Systems', 'Automotive', 'Chakan, Pune', 'Designs drivetrain parts and automated assembly lines.'],
    ['Konkan Infra Projects', 'Construction', 'Navi Mumbai', 'Plans and builds bridges, roads and water supply works.'],
    ['Bhima Power Electronics', 'Electronics and Energy', 'Bhosari, Pune', 'Makes inverters, drives and industrial control panels.'],
  ];

  const byName = {};
  for (const [name, industry, location, description] of companies) {
    const slug = name.toLowerCase().replaceAll(' ', '-');
    // Update instead of insert, because a company in use survives clearDemoData
    byName[name.split(' ')[0]] = await Company.findOneAndUpdate(
      { name },
      {
        industry,
        location,
        description,
        website: 'https://example.com',
        hrName: 'Demo HR Contact',
        hrEmail: `hr@${slug}.example.com`,
        hrPhone: '9000000099',
        isDemo: true,
      },
      { upsert: true, returnDocument: 'after' }
    );
  }
  return byName;
}

async function addDrives(companies) {
  const drives = {
    software: {
      company: companies.Sahyadri,
      title: 'Associate Software Engineer',
      description:
        'Join a product team that builds web applications for banking clients.\n\nYou will write and test features in JavaScript and Java, review code with senior engineers and support releases.\n\nSelection process: aptitude and coding test, technical interview, HR interview.',
      location: 'Hinjawadi, Pune',
      packageLpa: 7.5,
      eligibility: { minCgpa: 7, maxBacklogs: 0, departments: [COMP, AIML, ENTC], graduationYears: [BATCH] },
      deadline: daysFromNow(9),
      driveDate: daysFromNow(16, 10),
      status: 'Open',
    },
    data: {
      company: companies.Deccan,
      title: 'Data Analyst',
      description:
        'Work with delivery and warehouse data to find delays and forecast demand.\n\nYou will prepare datasets, build reports in SQL and Python, and present findings to clients.\n\nSelection process: SQL and statistics test, case discussion, HR interview.',
      location: 'Kharadi, Pune',
      packageLpa: 9,
      eligibility: { minCgpa: 8, maxBacklogs: 0, departments: [COMP, AIML], graduationYears: [BATCH] },
      deadline: daysFromNow(14),
      driveDate: daysFromNow(22, 10),
      status: 'Open',
    },
    design: {
      company: companies.Mula,
      title: 'Graduate Engineer Trainee, Design',
      description:
        'A one-year rotation through drivetrain design, prototyping and production.\n\nYou will create 3D models, prepare drawings and help run tests on new parts.\n\nSelection process: technical test, design exercise, interview.',
      location: 'Chakan, Pune',
      packageLpa: 5.2,
      eligibility: { minCgpa: 6.5, maxBacklogs: 1, departments: [MECH, ROBO, ELEC], graduationYears: [BATCH] },
      deadline: daysFromNow(6),
      driveDate: daysFromNow(12, 10),
      status: 'Open',
    },
    power: {
      company: companies.Bhima,
      title: 'Embedded Systems Intern',
      description:
        'A six-month internship in the motor drives team.\n\nYou will write firmware for test boards, measure results and document them.\n\nSelection process: C programming test, technical interview.',
      location: 'Bhosari, Pune',
      packageLpa: 3.6,
      jobType: 'Internship + Full-time',
      eligibility: { minCgpa: 7, maxBacklogs: 0, departments: [ENTC, ELEC, VLSI], graduationYears: [BATCH, BATCH + 1] },
      deadline: daysFromNow(20),
      status: 'Open',
    },
    cloud: {
      company: companies.Sahyadri,
      title: 'Cloud Support Engineer',
      description:
        'Keep client applications running on cloud servers.\n\nYou will monitor systems, solve support tickets and automate routine work with scripts.\n\nSelection process: aptitude test, technical interview, HR interview.',
      location: 'Hinjawadi, Pune',
      packageLpa: 6,
      eligibility: { minCgpa: 6.5, maxBacklogs: 0, departments: [COMP, AIML, ENTC, ELEC], graduationYears: [BATCH] },
      deadline: daysFromNow(-25),
      driveDate: daysFromNow(-18, 10),
      status: 'Closed',
    },
    site: {
      company: companies.Konkan,
      title: 'Site Engineer',
      description:
        'Supervise construction work on road and water supply projects.\n\nYou will check quality, track materials and report progress to the project manager.\n\nSelection process: technical interview, site visit, HR interview.',
      location: 'Navi Mumbai',
      packageLpa: 4.5,
      eligibility: { minCgpa: 6, maxBacklogs: 1, departments: [CIVIL, CHEM, MECH], graduationYears: [BATCH] },
      deadline: daysFromNow(-32),
      driveDate: daysFromNow(-24, 10),
      status: 'Closed',
    },
  };

  const saved = {};
  for (const [key, data] of Object.entries(drives)) saved[key] = await Drive.create({ ...data, isDemo: true });
  return saved;
}

async function addApplications(users, drives) {
  // student, drive, days ago, final status
  const records = [
    ['student', 'cloud', 30, 'Selected'],
    ['aarav.kulkarni', 'cloud', 31, 'Selected'],
    ['isha.patil', 'cloud', 29, 'Selected'],
    ['neha.bhosale', 'cloud', 28, 'Rejected'],
    ['tanvi.joshi', 'cloud', 28, 'Rejected'],
    ['omkar.shinde', 'site', 38, 'Selected'],
    ['pooja.gaikwad', 'site', 37, 'Selected'],
    ['rohan.deshmukh', 'site', 36, 'Rejected'],
    ['aarav.kulkarni', 'data', 5, 'Shortlisted'],
    ['sneha.jadhav', 'data', 5, 'Shortlisted'],
    ['student', 'data', 4, 'Shortlisted'],
    ['sneha.jadhav', 'software', 3, 'Applied'],
    ['isha.patil', 'software', 2, 'Applied'],
    ['rohan.deshmukh', 'design', 4, 'Shortlisted'],
    ['siddharth.pawar', 'design', 4, 'Shortlisted'],
    ['tanvi.joshi', 'design', 3, 'Applied'],
    ['kunal.chavan', 'power', 1, 'Applied'],
  ];

  for (const [student, drive, daysAgo, status] of records) {
    const appliedAt = daysFromNow(-daysAgo, 11);
    const history = [{ status: 'Applied', changedAt: appliedAt }];
    if (status !== 'Applied') history.push({ status: 'Shortlisted', changedAt: daysFromNow(-daysAgo + 2, 15) });
    if (status === 'Selected' || status === 'Rejected') {
      history.push({ status, changedAt: daysFromNow(-daysAgo + 3, 16) });
    }

    await Application.create(
      [
        {
          student: users[student]._id,
          drive: drives[drive]._id,
          status,
          history,
          isDemo: true,
          createdAt: appliedAt,
          updatedAt: history.at(-1).changedAt,
        },
      ],
      { timestamps: false }
    );
  }
  return records.length;
}

async function addAnnouncements(users) {
  const announcements = [
    ['Placement season registrations are open', 'Final-year students can register on the portal now. Complete your academic details before you apply, because eligibility is checked against them.', 'everyone', 'admin', 12],
    ['Resume-building session this Saturday', 'The TnP cell will hold a resume-building session at 10 am in the seminar hall. Bring a printed draft of your resume.', 'students', 'tpo', 6],
    ['Mock interviews for shortlisted students', 'Students shortlisted for Data Analyst can book a mock interview slot at the TnP office. Slots are given in order of request.', 'students', 'tpo', 2],
    ['Recruiter visit schedule', 'Please confirm the seminar hall and interview rooms for this month\'s drives by Friday.', 'tpo', 'admin', 4],
    ['Welcome to the new placement portal', 'Open drives, notices and placement results are now in one place. This is a demo notice.', 'everyone', 'tpo', 1],
  ];

  await Announcement.create(
    announcements.map(([title, message, audience, author, daysAgo]) => ({
      title,
      message,
      audience,
      author: users[author]._id,
      isDemo: true,
      createdAt: daysFromNow(-daysAgo, 10),
      updatedAt: daysFromNow(-daysAgo, 10),
    })),
    { timestamps: false }
  );
  return announcements.length;
}

async function run() {
  if (env.isProduction && !clearOnly) {
    throw new Error('Demo accounts have a public password, so they cannot be added when NODE_ENV is production.');
  }

  await connectDB();
  await clearDemoData();
  console.log('Old demo data removed.');
  if (clearOnly) return;

  const users = await addUsers();
  const companies = await addCompanies();
  const drives = await addDrives(companies);
  const applications = await addApplications(users, drives);
  const announcements = await addAnnouncements(users);

  console.log(
    `Added ${Object.keys(users).length} accounts, ${Object.keys(companies).length} companies, ` +
      `${Object.keys(drives).length} drives, ${applications} applications, ${announcements} announcements.`
  );
  console.log(`\nDemo logins (password ${DEMO_PASSWORD}):`);
  console.log('  Admin    admin@aissms.demo\n  TPO      tpo@aissms.demo\n  Student  student@aissms.demo');
}

try {
  await run();
} catch (error) {
  console.error(`Seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
