import { DEPARTMENTS } from '../utils/constants';
import Field from './Field';

// These two helpers and the fields are shared by the student's own profile
// page and the Admin's student form.
export function profileToForm(profile = {}) {
  return {
    phone: profile.phone || '',
    department: profile.department || '',
    graduationYear: profile.graduationYear || '',
    cgpa: profile.cgpa ?? '',
    activeBacklogs: profile.activeBacklogs ?? 0,
    tenthPercent: profile.tenthPercent ?? '',
    twelfthPercent: profile.twelfthPercent ?? '',
    skills: (profile.skills || []).join(', '),
    resumeUrl: profile.resumeUrl || '',
    linkedinUrl: profile.linkedinUrl || '',
  };
}

export function formToProfile(values) {
  const number = (value) => (value === '' ? null : Number(value));
  return {
    ...values,
    graduationYear: Number(values.graduationYear),
    activeBacklogs: Number(values.activeBacklogs),
    cgpa: number(values.cgpa),
    tenthPercent: number(values.tenthPercent),
    twelfthPercent: number(values.twelfthPercent),
    skills: values.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
  };
}

export default function AcademicFields({ form, cgpaRequired = false }) {
  const { field, errors } = form;
  const skillError = errors.skills || Object.entries(errors).find(([name, text]) => name.startsWith('skills[') && text)?.[1];

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Department" as="select" required placeholder="Choose a department" options={DEPARTMENTS} {...field('department')} />
      <Field label="Graduation year" type="number" required min="2000" max="2100" {...field('graduationYear')} />
      <Field label="CGPA" type="number" step="0.01" min="0" max="10" required={cgpaRequired} hint="Out of 10" {...field('cgpa')} />
      <Field label="Active backlogs" type="number" min="0" max="60" required {...field('activeBacklogs')} />
      <Field label="10th percentage" type="number" step="0.01" min="0" max="100" {...field('tenthPercent')} />
      <Field label="12th or diploma percentage" type="number" step="0.01" min="0" max="100" {...field('twelfthPercent')} />
      <Field label="Mobile number" type="tel" inputMode="numeric" required pattern="[6-9][0-9]{9}" title="10-digit mobile number" {...field('phone')} />
      <Field label="Skills" hint="Separate skills with commas" {...field('skills')} error={skillError} />
      <Field label="Resume link" type="url" placeholder="https://" hint="A shared link, for example from Google Drive" {...field('resumeUrl')} />
      <Field label="LinkedIn link" type="url" placeholder="https://" {...field('linkedinUrl')} />
    </div>
  );
}
