import Application from '../models/Application.js';
import Company, { PUBLIC_COMPANY_FIELDS } from '../models/Company.js';
import Drive from '../models/Drive.js';
import AppError from '../utils/AppError.js';
import { checkEligibility } from '../utils/eligibility.js';

const withCompany = { path: 'company', select: PUBLIC_COMPANY_FIELDS };

function checkDeadline(status, deadline) {
  if (status === 'Open' && deadline <= new Date()) {
    throw new AppError(400, 'An open drive needs a deadline in the future. Extend the deadline or close the drive.');
  }
}

async function findDrive(id) {
  const drive = await Drive.findById(id);
  if (!drive) throw new AppError(404, 'Placement drive not found.');
  return drive;
}

// Adds what one student needs to know: can I apply, and have I applied?
function forStudent(drive, student, application) {
  return {
    ...drive.toJSON(),
    ...checkEligibility(student.profile, drive.eligibility),
    application: application ? { _id: application._id, status: application.status } : null,
  };
}

// Staff see every drive with applicant counts. Students see the drives they
// can still apply to, each with their own eligibility.
export async function listDrives(req, res) {
  if (req.user.role === 'student') {
    const [drives, applications] = await Promise.all([
      Drive.find({ status: 'Open', deadline: { $gt: new Date() } }).populate(withCompany).sort({ deadline: 1 }),
      Application.find({ student: req.user._id }),
    ]);
    const byDrive = new Map(applications.map((application) => [String(application.drive), application]));
    return res.json({ items: drives.map((drive) => forStudent(drive, req.user, byDrive.get(String(drive._id)))) });
  }

  const [drives, counts] = await Promise.all([
    Drive.find().populate(withCompany).sort({ createdAt: -1 }),
    Application.aggregate([
      {
        $group: {
          _id: '$drive',
          applied: { $sum: 1 },
          selected: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } },
        },
      },
    ]),
  ]);
  const byDrive = Object.fromEntries(counts.map((row) => [row._id, row]));

  return res.json({
    items: drives.map((drive) => ({
      ...drive.toJSON(),
      applicationCount: byDrive[drive._id]?.applied || 0,
      selectedCount: byDrive[drive._id]?.selected || 0,
    })),
  });
}

export async function getDrive(req, res) {
  const drive = await findDrive(req.params.id);
  await drive.populate(withCompany);
  if (req.user.role !== 'student') return res.json({ drive });

  const application = await Application.findOne({ student: req.user._id, drive: drive._id });
  return res.json({ drive: forStudent(drive, req.user, application) });
}

export async function createDrive(req, res) {
  if (!(await Company.exists({ _id: req.valid.company }))) throw new AppError(400, 'Choose a company from the list.');
  checkDeadline(req.valid.status, req.valid.deadline);

  const drive = await Drive.create(req.valid);
  res.status(201).json({ drive: await drive.populate(withCompany) });
}

export async function updateDrive(req, res) {
  const drive = await findDrive(req.params.id);
  if (!(await Company.exists({ _id: req.valid.company }))) throw new AppError(400, 'Choose a company from the list.');
  checkDeadline(req.valid.status, req.valid.deadline);

  drive.set(req.valid);
  await drive.save();
  res.json({ drive: await drive.populate(withCompany) });
}

export async function updateDriveStatus(req, res) {
  const drive = await findDrive(req.params.id);
  checkDeadline(req.valid.status, drive.deadline);

  drive.status = req.valid.status;
  await drive.save();
  res.json({ drive: await drive.populate(withCompany) });
}

export async function deleteDrive(req, res) {
  const drive = await findDrive(req.params.id);
  if (await Application.exists({ drive: drive._id })) {
    throw new AppError(409, 'Students have applied to this drive, so it cannot be deleted. Close it instead.');
  }
  await drive.deleteOne();
  res.json({ message: 'Placement drive deleted.' });
}
