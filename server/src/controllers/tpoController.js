import User from '../models/User.js';
import AppError from '../utils/AppError.js';

async function findTpo(id) {
  const tpo = await User.findOne({ _id: id, role: 'tpo' });
  if (!tpo) throw new AppError(404, 'TPO account not found.');
  return tpo;
}

export async function listTpos(req, res) {
  res.json({ items: await User.find({ role: 'tpo' }).sort({ name: 1 }) });
}

export async function createTpo(req, res) {
  const { name, email, password } = req.valid;
  const tpo = new User({ name, email, role: 'tpo' });
  await tpo.setPassword(password);
  await tpo.save();
  res.status(201).json({ tpo });
}

export async function updateTpo(req, res) {
  const { name, email, password, isActive } = req.valid;
  const tpo = await findTpo(req.params.id);
  tpo.set({ name, email, ...(isActive !== undefined && { isActive }) });
  if (password) await tpo.setPassword(password);
  await tpo.save();
  res.json({ tpo });
}

export async function deleteTpo(req, res) {
  const tpo = await findTpo(req.params.id);
  await tpo.deleteOne();
  res.json({ message: 'TPO account deleted.' });
}
