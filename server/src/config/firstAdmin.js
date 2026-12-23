import User from '../models/User.js';
import { env } from './env.js';

// A new live database has no accounts, and free hosts often have no terminal
// for "npm run create-admin". So the first admin comes from ADMIN_EMAIL and
// ADMIN_PASSWORD. Once any admin exists, this does nothing.
export async function createFirstAdmin() {
  if (!env.adminEmail || !env.adminPassword) return;
  if (await User.exists({ role: 'admin' })) return;

  if (!env.adminEmail.includes('@') || env.adminPassword.length < 10) {
    console.error('First admin not created: use a valid ADMIN_EMAIL and an ADMIN_PASSWORD of at least 10 characters.');
    return;
  }

  const admin = new User({ name: 'Administrator', email: env.adminEmail, role: 'admin' });
  await admin.setPassword(env.adminPassword);
  await admin.save();
  console.log('First admin account created.');
}
