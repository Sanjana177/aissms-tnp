import mongoose from 'mongoose';
import { AUDIENCES } from '../config/constants.js';

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    // everyone = also shown on the public website
    audience: { type: String, enum: AUDIENCES, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Announcement', announcementSchema);
