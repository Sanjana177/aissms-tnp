import Announcement from '../models/Announcement.js';
import AppError from '../utils/AppError.js';

const withAuthor = { path: 'author', select: 'name role' };

// Students see only what is meant for them. Staff publish announcements, so they see all.
export async function listAnnouncements(req, res) {
  const filter = req.user.role === 'student' ? { audience: { $in: ['everyone', 'students'] } } : {};
  res.json({ items: await Announcement.find(filter).populate(withAuthor).sort({ createdAt: -1 }).limit(200) });
}

export async function createAnnouncement(req, res) {
  const announcement = await Announcement.create({ ...req.valid, author: req.user._id });
  res.status(201).json({ announcement: await announcement.populate(withAuthor) });
}

// Admin can change any announcement, a TPO only their own
async function findEditable(id, user) {
  const announcement = await Announcement.findById(id);
  if (!announcement) throw new AppError(404, 'Announcement not found.');
  if (user.role !== 'admin' && String(announcement.author) !== String(user._id)) {
    throw new AppError(403, 'You can only change announcements that you published.');
  }
  return announcement;
}

export async function updateAnnouncement(req, res) {
  const announcement = await findEditable(req.params.id, req.user);
  announcement.set(req.valid);
  await announcement.save();
  res.json({ announcement: await announcement.populate(withAuthor) });
}

export async function deleteAnnouncement(req, res) {
  const announcement = await findEditable(req.params.id, req.user);
  await announcement.deleteOne();
  res.json({ message: 'Announcement deleted.' });
}
