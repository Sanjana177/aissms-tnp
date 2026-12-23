import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

const createToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

// Compared when no account matches, so both cases take the same time
const DUMMY_HASH = bcrypt.hashSync('no-such-account', 10);

// Public registration only ever creates students
export async function register(req, res) {
  const { name, email, password, ...profile } = req.valid;

  const user = new User({ name, email, role: 'student', profile });
  await user.setPassword(password);
  await user.save();

  res.status(201).json({ token: createToken(user), user });
}

export async function login(req, res) {
  const { email, password } = req.valid;
  const user = await User.findOne({ email }).select('+passwordHash');

  const passwordMatches = user
    ? await user.checkPassword(password)
    : await bcrypt.compare(password, DUMMY_HASH);

  if (!user || !passwordMatches) throw new AppError(401, 'Incorrect email or password.');
  if (!user.isActive) throw new AppError(403, 'This account has been deactivated. Contact the TnP cell.');

  res.json({ token: createToken(user), user });
}

export function me(req, res) {
  res.json({ user: req.user });
}
