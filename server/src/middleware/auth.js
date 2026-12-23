import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

// Checks the token and loads the account. Reading the account on each request
// means a deleted or deactivated user is locked out at once.
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new AppError(401, 'Please log in to continue.');

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'Your session has expired. Please log in again.');
  }

  const user = await User.findById(payload.id);
  if (!user || !user.isActive) {
    throw new AppError(401, 'This account is no longer active. Contact the TnP cell.');
  }

  req.user = user;
  next();
}

// Use after requireAuth, for example: allowRoles('admin', 'tpo')
export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError(403, 'You do not have permission to do this.');
    }
    next();
  };
}
