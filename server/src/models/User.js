import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { DEPARTMENTS, ROLES } from '../config/constants.js';

// Only students have a profile.
const profileSchema = new mongoose.Schema(
  {
    prn: { type: String, required: true, trim: true, uppercase: true },
    phone: { type: String, required: true, trim: true },
    department: { type: String, enum: DEPARTMENTS, required: true },
    graduationYear: { type: Number, required: true },
    // cgpa stays empty until the student fills in their academic details
    cgpa: { type: Number, min: 0, max: 10, default: null },
    activeBacklogs: { type: Number, min: 0, default: 0 },
    tenthPercent: { type: Number, min: 0, max: 100, default: null },
    twelfthPercent: { type: Number, min: 0, max: 100, default: null }, // or diploma
    skills: { type: [String], default: [] },
    resumeUrl: { type: String, trim: true, default: '' },
    linkedinUrl: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false keeps the hash out of every query unless it is asked for
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: Object.values(ROLES), required: true },
    isActive: { type: Boolean, default: true },
    profile: { type: profileSchema, default: undefined },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// A PRN belongs to one student. Admin and TPO accounts have none.
userSchema.index(
  { 'profile.prn': 1 },
  { unique: true, partialFilterExpression: { 'profile.prn': { $exists: true } } }
);
userSchema.index({ role: 1, 'profile.graduationYear': 1, 'profile.department': 1 });

userSchema.methods.setPassword = async function setPassword(password) {
  this.passwordHash = await bcrypt.hash(password, 10);
};

userSchema.methods.checkPassword = function checkPassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

// A second guard: never send the hash, even if a query selected it.
userSchema.set('toJSON', {
  transform: (doc, json) => {
    delete json.passwordHash;
    delete json.__v;
    return json;
  },
});

export default mongoose.model('User', userSchema);
