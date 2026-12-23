// The server keeps the same lists in server/src/config/constants.js.
// Change both files together.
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

// Only used by the client
export const AUDIENCE_LABELS = {
  everyone: 'Everyone (also on the website)',
  students: 'Students only',
  tpo: 'TPO only',
};

export const COLLEGE = {
  name: 'AISSMS College of Engineering',
  address: '1 Kennedy Road, Pune 411 001, Maharashtra',
  phone: '020 2605 7660 / 2605 8587',
  phoneLink: 'tel:+912026057660',
  website: 'https://aissmscoe.com',
};
