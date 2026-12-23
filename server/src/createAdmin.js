// Creates a real admin account, or resets the password of an existing one.
// Usage: npm run create-admin -- "Full Name" email@example.com "password"
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';

const [name, email, password] = process.argv.slice(2);

if (!name || !email?.includes('@') || !password || password.length < 8) {
  console.error('Usage: npm run create-admin -- "Full Name" email@example.com "password (8+ characters)"');
  process.exit(1);
}

await connectDB();
const existing = await User.findOne({ email: email.toLowerCase() });

if (existing && existing.role !== 'admin') {
  console.error(`${email} already belongs to a ${existing.role} account.`);
  process.exitCode = 1;
} else {
  const admin = existing || new User({ email, role: 'admin' });
  admin.name = name;
  admin.isActive = true;
  await admin.setPassword(password);
  await admin.save();
  console.log(existing ? 'Admin password updated.' : 'Admin account created.');
}
await mongoose.disconnect();
