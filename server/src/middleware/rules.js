import { body, param } from 'express-validator';
import {
  APPLICATION_STATUSES,
  AUDIENCES,
  DEPARTMENTS,
  DRIVE_STATUSES,
  JOB_TYPES,
} from '../config/constants.js';

const text = (field, label, max = 100) =>
  body(field)
    .isString().withMessage(`${label} is required.`)
    .trim()
    .notEmpty().withMessage(`${label} is required.`)
    .isLength({ max }).withMessage(`${label} can be at most ${max} characters.`);

const optionalText = (field, label, max = 100) =>
  body(field)
    .optional()
    .isString().withMessage(`${label} must be text.`)
    .trim()
    .isLength({ max }).withMessage(`${label} can be at most ${max} characters.`);

// Only http(s) links, so a saved link can never run a script
const optionalUrl = (field, label) =>
  body(field)
    .optional({ values: 'falsy' })
    .isString().withMessage(`${label} must be a link.`)
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage(`${label} must be a full link starting with https://`);

const email = body('email')
  .isString().withMessage('Email is required.')
  .trim()
  .toLowerCase()
  .isEmail().withMessage('Enter a valid email address.');

const checkPassword = (chain) =>
  chain
    .isString().withMessage('Password is required.')
    .isLength({ min: 8 }).withMessage('Password must have at least 8 characters.')
    .custom((value) => Buffer.byteLength(value) <= 72).withMessage('Password is too long.')
    .matches(/[A-Za-z]/).withMessage('Password must include a letter.')
    .matches(/\d/).withMessage('Password must include a number.');

const newPassword = checkPassword(body('password'));
const optionalPassword = checkPassword(body('password').optional({ values: 'falsy' }));

const isActive = body('isActive').optional().isBoolean({ strict: true }).withMessage('Choose active or inactive.');

const phone = body('phone')
  .isString().withMessage('Phone number is required.')
  .trim()
  .matches(/^[6-9]\d{9}$/).withMessage('Enter a 10-digit mobile number.');

const prn = body('prn')
  .isString().withMessage('PRN is required.')
  .trim()
  .toUpperCase()
  .matches(/^[A-Z0-9]{6,15}$/).withMessage('PRN must be 6 to 15 letters and numbers.');

const department = body('department').isIn(DEPARTMENTS).withMessage('Choose a department.');

const graduationYear = body('graduationYear')
  .isInt({ min: 2000, max: 2100 }).withMessage('Enter a valid graduation year.')
  .toInt();

const optionalNumber = (field, label, max) =>
  body(field)
    .optional({ values: 'null' })
    .isFloat({ min: 0, max }).withMessage(`${label} must be between 0 and ${max}.`)
    .toFloat();

const academicRules = [
  phone,
  department,
  graduationYear,
  optionalNumber('cgpa', 'CGPA', 10),
  body('activeBacklogs')
    .optional()
    .isInt({ min: 0, max: 60 }).withMessage('Active backlogs must be a whole number from 0 to 60.')
    .toInt(),
  optionalNumber('tenthPercent', '10th percentage', 100),
  optionalNumber('twelfthPercent', '12th or diploma percentage', 100),
  body('skills').optional().isArray({ max: 30 }).withMessage('Add at most 30 skills.'),
  body('skills.*').isString().withMessage('Skills must be text.').trim().isLength({ min: 1, max: 40 })
    .withMessage('Each skill can be at most 40 characters.'),
  optionalUrl('resumeUrl', 'Resume link'),
  optionalUrl('linkedinUrl', 'LinkedIn link'),
];

export const idRule = [param('id').isMongoId().withMessage('This record does not exist.')];

export const loginRules = [
  body('email').isString().withMessage('Enter your email.').trim().toLowerCase()
    .notEmpty().withMessage('Enter your email.'),
  body('password').isString().withMessage('Enter your password.').notEmpty().withMessage('Enter your password.'),
];

export const registerRules = [text('name', 'Full name'), email, newPassword, prn, phone, department, graduationYear];

export const myProfileRules = [text('name', 'Full name'), ...academicRules];

export const createStudentRules = [text('name', 'Full name'), email, newPassword, prn, ...academicRules];
export const updateStudentRules = [text('name', 'Full name'), email, optionalPassword, prn, isActive, ...academicRules];

export const createTpoRules = [text('name', 'Full name'), email, newPassword];
export const updateTpoRules = [text('name', 'Full name'), email, optionalPassword, isActive];

export const companyRules = [
  text('name', 'Company name'),
  text('industry', 'Industry'),
  text('location', 'Location'),
  optionalUrl('website', 'Website'),
  optionalText('description', 'Description', 1000),
  optionalText('hrName', 'Contact name'),
  body('hrEmail').optional({ values: 'falsy' }).isString().trim().toLowerCase()
    .isEmail().withMessage('Enter a valid email address.'),
  optionalText('hrPhone', 'Contact phone', 20),
];

export const driveRules = [
  body('company').isMongoId().withMessage('Choose a company.'),
  text('title', 'Job role'),
  text('description', 'Job description', 5000),
  body('jobType').isIn(JOB_TYPES).withMessage('Choose a job type.'),
  text('location', 'Job location'),
  body('packageLpa').isFloat({ min: 0.1, max: 500 }).withMessage('Enter the package in LPA, for example 6.5.').toFloat(),
  body('eligibility.minCgpa').isFloat({ min: 0, max: 10 }).withMessage('Minimum CGPA must be between 0 and 10.').toFloat(),
  body('eligibility.maxBacklogs').isInt({ min: 0, max: 60 })
    .withMessage('Backlogs allowed must be a whole number from 0 to 60.').toInt(),
  body('eligibility.departments').isArray({ min: 1 }).withMessage('Choose at least one department.'),
  body('eligibility.departments.*').isIn(DEPARTMENTS).withMessage('Choose a department from the list.'),
  body('eligibility.graduationYears').isArray({ min: 1, max: 10 }).withMessage('Add at least one graduation year.'),
  body('eligibility.graduationYears.*').isInt({ min: 2000, max: 2100 }).withMessage('Enter valid graduation years.').toInt(),
  body('deadline').isISO8601().withMessage('Choose the application deadline.').toDate(),
  body('driveDate').optional({ values: 'falsy' }).isISO8601().withMessage('Choose a valid drive date.').toDate(),
  body('status').isIn(DRIVE_STATUSES).withMessage('Choose a status.'),
];

export const driveStatusRules = [body('status').isIn(DRIVE_STATUSES).withMessage('Choose a status.')];

export const applyRules = [body('driveId').isMongoId().withMessage('This drive does not exist.')];

export const applicationStatusRules = [
  body('status').isIn(APPLICATION_STATUSES).withMessage('Choose a status.'),
];

export const announcementRules = [
  text('title', 'Title', 150),
  text('message', 'Message', 3000),
  body('audience').isIn(AUDIENCES).withMessage('Choose who should see this.'),
];
