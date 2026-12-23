import mongoose from 'mongoose';
import { DEPARTMENTS, DRIVE_STATUSES, JOB_TYPES } from '../config/constants.js';

const driveSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    jobType: { type: String, enum: JOB_TYPES, default: 'Full-time' },
    location: { type: String, required: true, trim: true },
    packageLpa: { type: Number, required: true, min: 0 }, // lakh rupees per annum
    eligibility: {
      minCgpa: { type: Number, min: 0, max: 10, default: 0 },
      maxBacklogs: { type: Number, min: 0, default: 0 },
      departments: { type: [{ type: String, enum: DEPARTMENTS }], required: true },
      graduationYears: { type: [Number], required: true },
    },
    deadline: { type: Date, required: true },
    driveDate: { type: Date, default: null },
    status: { type: String, enum: DRIVE_STATUSES, default: 'Open' },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true, id: false }
);

// True only while students can still apply
driveSchema.virtual('acceptingApplications').get(function acceptingApplications() {
  return this.status === 'Open' && this.deadline > new Date();
});

driveSchema.set('toJSON', { virtuals: true, versionKey: false });

export default mongoose.model('Drive', driveSchema);
