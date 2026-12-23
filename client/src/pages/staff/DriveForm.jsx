import Button from '../../components/Button';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import Field, { FormMessage } from '../../components/Field';
import Modal from '../../components/Modal';
import useFetch from '../../hooks/useFetch';
import useForm from '../../hooks/useForm';
import { companyApi, driveApi } from '../../services/api';
import { DEPARTMENTS, DRIVE_STATUSES, JOB_TYPES } from '../../utils/constants';
import { toDateTimeInput } from '../../utils/format';

function FormFields({ drive, companies, onClose, onSaved }) {
  const rules = drive?.eligibility;
  const form = useForm(
    {
      company: drive?.company?._id || '',
      title: drive?.title || '',
      description: drive?.description || '',
      jobType: drive?.jobType || JOB_TYPES[0],
      location: drive?.location || '',
      packageLpa: drive?.packageLpa ?? '',
      minCgpa: rules?.minCgpa ?? '',
      maxBacklogs: rules?.maxBacklogs ?? 0,
      departments: rules?.departments || [],
      graduationYears: rules?.graduationYears.join(', ') || '',
      deadline: toDateTimeInput(drive?.deadline),
      driveDate: toDateTimeInput(drive?.driveDate),
      status: drive?.status || 'Open',
    },
    async ({ minCgpa, maxBacklogs, departments, graduationYears, deadline, driveDate, ...values }) => {
      const data = {
        ...values,
        packageLpa: Number(values.packageLpa),
        deadline: new Date(deadline).toISOString(),
        driveDate: driveDate ? new Date(driveDate).toISOString() : '',
        eligibility: {
          minCgpa: Number(minCgpa),
          maxBacklogs: Number(maxBacklogs),
          departments,
          graduationYears: graduationYears.split(',').map((year) => year.trim()).filter(Boolean).map(Number),
        },
      };
      await (drive ? driveApi.update(drive._id, data) : driveApi.create(data));
      onSaved(drive ? 'Placement drive updated.' : 'Placement drive created.');
    }
  );

  const { errors, values } = form;
  // Errors for a list arrive as "eligibility.graduationYears[0]"
  const errorFor = (name) => Object.entries(errors).find(([key, text]) => text && key.startsWith(`eligibility.${name}`))?.[1];
  const allSelected = values.departments.length === DEPARTMENTS.length;
  const toggle = (name) =>
    form.setValue('departments', values.departments.includes(name) ? values.departments.filter((d) => d !== name) : [...values.departments, name]);

  return (
    <form onSubmit={form.submit} className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Company" as="select" required placeholder="Choose a company" options={companies.map(({ _id, name }) => ({ value: _id, label: name }))} {...form.field('company')} />
        <Field label="Job role" required maxLength="100" {...form.field('title')} />
        <Field label="Job type" as="select" required options={JOB_TYPES} {...form.field('jobType')} />
        <Field label="Job location" required maxLength="100" {...form.field('location')} />
        <Field label="Package in LPA" type="number" step="0.01" min="0.1" max="500" required hint="Lakh rupees per year, for example 6.5" {...form.field('packageLpa')} />
        <Field label="Status" as="select" required options={DRIVE_STATUSES} hint="Students can apply only while a drive is open" {...form.field('status')} />
        <Field label="Application deadline" type="datetime-local" required {...form.field('deadline')} />
        <Field label="Drive date" type="datetime-local" {...form.field('driveDate')} />
      </div>
      <Field label="Job description" as="textarea" rows={6} required maxLength="5000" hint="Include the work, skills and selection rounds" {...form.field('description')} />

      <fieldset className="rounded-md bg-navy-50 p-4">
        <legend className="float-left mb-4 w-full font-heading text-lg font-semibold text-navy-900">Eligibility criteria</legend>
        <div className="clear-both grid gap-5 sm:grid-cols-3">
          <Field label="Minimum CGPA" type="number" step="0.01" min="0" max="10" required {...form.field('minCgpa')} error={errorFor('minCgpa')} />
          <Field label="Backlogs allowed" type="number" min="0" max="60" required {...form.field('maxBacklogs')} error={errorFor('maxBacklogs')} />
          <Field label="Graduation years" required placeholder="2027, 2028" {...form.field('graduationYears')} error={errorFor('graduationYears')} />
        </div>
        <div className="mt-5" role="group" aria-label="Departments">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-slate-800">Departments</p>
            <Button size="sm" variant="ghost" onClick={() => form.setValue('departments', allSelected ? [] : [...DEPARTMENTS])}>
              {allSelected ? 'Clear all' : 'Select all'}
            </Button>
          </div>
          <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {DEPARTMENTS.map((name) => (
              <label key={name} className="flex items-start gap-2">
                <input type="checkbox" className="mt-1.5 size-4 shrink-0 accent-navy-800" checked={values.departments.includes(name)} onChange={() => toggle(name)} />
                {name}
              </label>
            ))}
          </div>
          {errorFor('departments') && <p className="mt-2 text-sm font-semibold text-brand-700">{errorFor('departments')}</p>}
        </div>
      </fieldset>

      <FormMessage>{form.message}</FormMessage>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={form.saving}>{drive ? 'Save changes' : 'Create drive'}</Button>
      </div>
    </form>
  );
}

export default function DriveForm({ drive, onClose, onSaved }) {
  const companies = useFetch(() => companyApi.list(), []);
  return (
    <Modal wide title={drive ? 'Edit placement drive' : 'Create placement drive'} onClose={onClose}>
      <AsyncContent state={companies}>
        {({ items }) =>
          items.length === 0 ? (
            <EmptyState title="Add a company first">A drive belongs to a company. Add it on the Companies page, then come back.</EmptyState>
          ) : (
            <FormFields drive={drive} companies={items} onClose={onClose} onSaved={onSaved} />
          )
        }
      </AsyncContent>
    </Modal>
  );
}
