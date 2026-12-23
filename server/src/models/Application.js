import mongoose from 'mongoose';
import { APPLICATION_STATUSES } from '../config/constants.js';

const applicationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    drive: { type: mongoose.Schema.Types.ObjectId, ref: 'Drive', required: true, index: true },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'Applied' },
    // One entry for every status change, oldest first
    history: [
      {
        _id: false,
        status: { type: String, enum: APPLICATION_STATUSES, required: true },
        changedAt: { type: Date, default: Date.now },
      },
    ],
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// The database itself refuses a second application to the same drive
applicationSchema.index({ student: 1, drive: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);
