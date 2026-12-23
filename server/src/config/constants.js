// The client keeps a copy of these lists in client/src/utils/constants.js.
// Change both files together (tests/constants.test.js checks that they match).

export const ROLES = { ADMIN: 'admin', TPO: 'tpo', STUDENT: 'student' };

export const DEPARTMENTS = [
  'Artificial Intelligence and Machine Learning',
  'Chemical Engineering',
  'Civil Engineering',
  'Computer Engineering',
  'Electrical Engineering',
  'Electronics and Telecommunication Engineering',
  'Electronics Engineering (VLSI Design and Technology)',
  'Mechanical Engineering',
  'Mechanical Engineering (Sandwich)',
  'Robotics and Automation',
];

export const DRIVE_STATUSES = ['Open', 'Closed'];
export const JOB_TYPES = ['Full-time', 'Internship', 'Internship + Full-time'];
export const APPLICATION_STATUSES = ['Applied', 'Shortlisted', 'Selected', 'Rejected'];
export const AUDIENCES = ['everyone', 'students', 'tpo'];
