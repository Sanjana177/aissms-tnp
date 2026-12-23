import mongoose from 'mongoose';
import { APPLICATION_STATUSES } from '../config/constants.js';
import Application from '../models/Application.js';
import { PUBLIC_COMPANY_FIELDS } from '../models/Company.js';
import Drive from '../models/Drive.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { checkEligibility } from '../utils/eligibility.js';
import { getPaging, searchRegex, textParam } from '../utils/query.js';

const withDrive = { path: 'drive', populate: { path: 'company', select: PUBLIC_COMPANY_FIELDS } };
const withStudent = { path: 'student', select: 'name email profile' };

// All checks run here on the server. The browser only shows their result.
export async function apply(req, res) {
  const drive = await Drive.findById(req.valid.driveId);
  if (!drive) throw new AppError(404, 'Placement drive not found.');
  if (!drive.acceptingApplications) throw new AppError(400, 'Applications for this drive are closed.');

  const { eligible, reasons } = checkEligibility(req.user.profile, drive.eligibility);
  if (!eligible) throw new AppError(403, `You are not eligible for this drive. ${reasons.join('. ')}.`);

  // The unique index on student + drive rejects a second application
  const application = await Application.create({
    student: req.user._id,
    drive: drive._id,
    history: [{ status: 'Applied' }],
  });
  res.status(201).json({ application });
}

export async function listMyApplications(req, res) {
  const items = await Application.find({ student: req.user._id }).populate(withDrive).sort({ createdAt: -1 });
  res.json({ items });
}

export async function listApplications(req, res) {
  const { page, limit, skip } = getPaging(req.query);
  const drive = textParam(req.query.drive);
  const status = textParam(req.query.status);
  const search = textParam(req.query.search);

  const filter = {};
  if (drive && mongoose.isValidObjectId(drive)) filter.drive = drive;
  if (APPLICATION_STATUSES.includes(status)) filter.status = status;
  if (search) {
    const regex = searchRegex(search);
    filter.student = {
      $in: await User.find({ role: 'student', $or: [{ name: regex }, { 'profile.prn': regex }] }).distinct('_id'),
    };
  }

  const [items, total] = await Promise.all([
    Application.find(filter).populate(withDrive).populate(withStudent)
      .sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit),
    Application.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}

export async function updateApplicationStatus(req, res) {
  const application = await Application.findById(req.params.id);
  if (!application) throw new AppError(404, 'Application not found.');

  if (application.status !== req.valid.status) {
    application.status = req.valid.status;
    application.history.push({ status: req.valid.status });
    await application.save();
  }
  await application.populate([withDrive, withStudent]);
  res.json({ application });
}
