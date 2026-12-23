import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    industry: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    website: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    // Contact details are for Admin and TPO only
    hrName: { type: String, trim: true, default: '' },
    hrEmail: { type: String, trim: true, lowercase: true, default: '' },
    hrPhone: { type: String, trim: true, default: '' },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// The fields that students and website visitors may see
export const PUBLIC_COMPANY_FIELDS = 'name industry location website description isDemo';

export default mongoose.model('Company', companySchema);
