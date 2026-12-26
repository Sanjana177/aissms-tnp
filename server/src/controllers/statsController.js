import { env } from '../config/env.js';
import Announcement from '../models/Announcement.js';
import Application from '../models/Application.js';
import Company from '../models/Company.js';
import Drive from '../models/Drive.js';
import User from '../models/User.js';
import { checkEligibility } from '../utils/eligibility.js';
import { getPlacementStats } from '../utils/placementStats.js';
import { textParam } from '../utils/query.js';

const openDrives = () => ({ status: 'Open', deadline: { $gt: new Date() } });

// Dashboard overview for Admin and TPO
export async function staffOverview(req, res) {
  const [{ summary }, tpos, companies, drives, open, statusCounts, upcoming, recent] = await Promise.all([
    getPlacementStats(),
    User.countDocuments({ role: 'tpo' }),
    Company.countDocuments(),
    Drive.countDocuments(),
    Drive.countDocuments(openDrives()),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Drive.find(openDrives()).populate('company', 'name').sort({ deadline: 1 }).limit(5),
    Application.find()
      .populate('student', 'name profile.department')
      .populate({ path: 'drive', select: 'title company', populate: { path: 'company', select: 'name' } })
      .sort({ createdAt: -1 })
      .limit(6),
  ]);

  res.json({
    summary: { ...summary, tpos, companies, drives, openDrives: open },
    applicationsByStatus: Object.fromEntries(statusCounts.map((row) => [row._id, row.count])),
    closingSoon: upcoming,
    recentApplications: recent,
  });
}

// Full report for Admin and TPO, optionally for one graduation year
export async function placementReport(req, res) {
  res.json(await getPlacementStats(Number(textParam(req.query.graduationYear)) || undefined));
}

export async function studentOverview(req, res) {
  const [drives, applications] = await Promise.all([
    Drive.find(openDrives()),
    Application.find({ student: req.user._id }).select('status drive'),
  ]);
  const applied = new Set(applications.map((application) => String(application.drive)));
  const eligible = drives.filter((drive) => checkEligibility(req.user.profile, drive.eligibility).eligible);
  const count = (status) => applications.filter((application) => application.status === status).length;

  res.json({
    openDrives: drives.length,
    eligibleToApply: eligible.filter((drive) => !applied.has(String(drive._id))).length,
    applications: applications.length,
    shortlisted: count('Shortlisted'),
    selected: count('Selected'),
  });
}

// ---- Public website. No names, PRNs or contact details leave these. ----

export async function publicHome(req, res) {
  const [{ summary }, companies, drives, announcements, sample, demoLogin] = await Promise.all([
    getPlacementStats(),
    Company.countDocuments(),
    Drive.find(openDrives())
      .select('title company packageLpa deadline jobType location isDemo')
      .populate('company', 'name')
      .sort({ deadline: 1 })
      .limit(6)
      .lean(),
    Announcement.find({ audience: 'everyone' }).select('title message createdAt').sort({ createdAt: -1 }).limit(3),
    User.exists({ isDemo: true }),
    User.exists({ isDemo: true, role: 'admin' }),
  ]);
  res.json({
    summary: { ...summary, companies },
    drives,
    announcements,
    hasSampleData: Boolean(sample),
    // The login page offers the demo accounts only on your own computer
    hasDemoLogins: Boolean(demoLogin) && !env.isProduction,
  });
}

export async function publicStats(req, res) {
  const { offers, ...stats } = await getPlacementStats(Number(textParam(req.query.graduationYear)) || undefined);
  res.json(stats);
}

export async function publicCompanies(req, res) {
  const [companies, drives] = await Promise.all([
    Company.find().select('name industry location website description isDemo').sort({ name: 1 }).lean(),
    Drive.aggregate([
      { $group: { _id: '$company', drives: { $sum: 1 }, highestLpa: { $max: '$packageLpa' } } },
    ]),
  ]);
  const byCompany = Object.fromEntries(drives.map((row) => [row._id, row]));
  res.json({
    items: companies.map((company) => ({
      ...company,
      drives: byCompany[company._id]?.drives || 0,
      highestLpa: byCompany[company._id]?.highestLpa || null,
    })),
  });
}
