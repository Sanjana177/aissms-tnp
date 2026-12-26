import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import AcademicFields, { formToProfile, profileToForm } from '../../components/AcademicFields';
import { SampleTag, StatusBadge } from '../../components/Badges';
import Button from '../../components/Button';
import DataTable, { Pagination } from '../../components/DataTable';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import Field, { FormMessage } from '../../components/Field';
import Modal, { ConfirmDialog } from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useDebounce from '../../hooks/useDebounce';
import useFetch from '../../hooks/useFetch';
import useForm from '../../hooks/useForm';
import { studentApi } from '../../services/api';
import { DEPARTMENTS } from '../../utils/constants';
import { formatPackage } from '../../utils/format';

function StudentForm({ student, onClose, onSaved }) {
  const form = useForm(
    {
      name: student?.name || '',
      email: student?.email || '',
      prn: student?.profile.prn || '',
      password: '',
      isActive: student?.isActive ?? true,
      ...profileToForm(student?.profile),
    },
    async (values) => {
      const data = formToProfile(values);
      await (student ? studentApi.update(student._id, data) : studentApi.create(data));
      onSaved(student ? 'Student updated.' : 'Student added.');
    }
  );

  return (
    <Modal wide title={student ? 'Edit student' : 'Add student'} onClose={onClose}>
      <form onSubmit={form.submit} className="space-y-6">
        <FormMessage>{form.message}</FormMessage>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" required maxLength="100" {...form.field('name')} />
          <Field label="PRN" required pattern="[A-Za-z0-9]{6,15}" title="6 to 15 letters and numbers" {...form.field('prn')} />
          <Field label="Email" type="email" required {...form.field('email')} />
          <Field
            label={student ? 'New password' : 'Password'}
            type="password"
            autoComplete="new-password"
            required={!student}
            minLength="8"
            hint={student ? 'Leave empty to keep the current one' : 'At least 8 characters with a letter and a number'}
            {...form.field('password')}
          />
        </div>
        <AcademicFields form={form} />
        {student && (
          <label className="flex items-center gap-3 font-semibold text-slate-800">
            <input type="checkbox" className="size-4 accent-navy-800" checked={form.values.isActive} onChange={(event) => form.setValue('isActive', event.target.checked)} />
            This student can log in
          </label>
        )}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={form.saving}>{student ? 'Save changes' : 'Add student'}</Button>
        </div>
      </form>
    </Modal>
  );
}

function StudentDetails({ id, onClose }) {
  const details = useFetch(() => studentApi.get(id), [id]);
  return (
    <Modal wide title="Student details" onClose={onClose}>
      <AsyncContent state={details}>
        {({ student, applications }) => {
          const { profile } = student;
          const rows = [
            ['PRN', profile.prn],
            ['Email', student.email],
            ['Mobile', profile.phone],
            ['Department', profile.department],
            ['Graduation year', profile.graduationYear],
            ['CGPA', profile.cgpa ?? 'Not added'],
            ['Active backlogs', profile.activeBacklogs],
            ['10th', profile.tenthPercent === null ? 'Not added' : `${profile.tenthPercent}%`],
            ['12th or diploma', profile.twelfthPercent === null ? 'Not added' : `${profile.twelfthPercent}%`],
            ['Skills', profile.skills.join(', ') || 'Not added'],
          ];
          return (
            <>
              <h3 className="text-2xl">{student.name}<SampleTag show={student.isDemo} /></h3>
              <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {rows.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-slate-600">{label}</dt>
                    <dd className="font-semibold break-words text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 flex gap-5">
                {profile.resumeUrl && <a className="link" href={profile.resumeUrl} target="_blank" rel="noreferrer">Resume</a>}
                {profile.linkedinUrl && <a className="link" href={profile.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn</a>}
              </p>
              <h3 className="mt-6 text-xl">Applications</h3>
              {applications.length === 0 ? (
                <p className="mt-2">No applications yet.</p>
              ) : (
                <ul className="mt-2 divide-y divide-navy-100">
                  {applications.map((application) => (
                    <li key={application._id} className="flex items-center justify-between gap-4 py-3">
                      <span>
                        <span className="block font-semibold text-navy-900">{application.drive.title}</span>
                        <span className="text-sm">{application.drive.company?.name}, {formatPackage(application.drive.packageLpa)}</span>
                      </span>
                      <StatusBadge status={application.status} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          );
        }}
      </AsyncContent>
    </Modal>
  );
}

export default function Students() {
  const isAdmin = useAuth().user.role === 'admin';
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ department: '', graduationYear: '', page: 1 });
  const [dialog, setDialog] = useState(null); // { type: 'view' | 'form' | 'delete', student }
  const query = useDebounce(search);

  const students = useFetch(() => studentApi.list({ ...filters, search: query }), [filters, query]);
  const changeFilter = (name, value) => setFilters({ ...filters, page: 1, [name]: value });
  const close = () => setDialog(null);
  const done = (message) => {
    close();
    toast(message);
    students.reload();
  };

  const columns = [
    {
      header: 'Student',
      cell: (student) => (
        <>
          <span className="font-semibold text-navy-900">{student.name}</span>
          <SampleTag show={student.isDemo} />
          <span className="block text-sm text-slate-600">{student.profile.prn}</span>
          <span className="block text-sm break-all text-slate-600 lg:break-normal">{student.email}</span>
        </>
      ),
    },
    { header: 'Department', cell: (student) => student.profile.department },
    { header: 'Batch', cell: (student) => student.profile.graduationYear },
    { header: 'CGPA', align: 'right', cell: (student) => student.profile.cgpa ?? 'Not added' },
    { header: 'Backlogs', align: 'right', cell: (student) => student.profile.activeBacklogs },
    {
      header: 'Status',
      cell: (student) => {
        if (!student.isActive) return <StatusBadge status="Inactive" />;
        return student.isPlaced ? <StatusBadge status="Placed" /> : <span className="text-slate-600">Not placed</span>;
      },
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (student) => (
        <span className="inline-flex gap-1">
          <Button size="sm" variant="ghost" icon={Eye} aria-label={`View ${student.name}`} onClick={() => setDialog({ type: 'view', student })} />
          {isAdmin && (
            <>
              <Button size="sm" variant="ghost" icon={Pencil} aria-label={`Edit ${student.name}`} onClick={() => setDialog({ type: 'form', student })} />
              <Button size="sm" variant="ghost" icon={Trash2} aria-label={`Delete ${student.name}`} onClick={() => setDialog({ type: 'delete', student })} />
            </>
          )}
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Students" description={isAdmin ? 'Add, correct and remove student accounts.' : 'Registered students and their academic details.'}>
        {isAdmin && <Button icon={Plus} onClick={() => setDialog({ type: 'form' })}>Add student</Button>}
      </PageHeader>
      <div className="panel">
        <div className="flex flex-wrap gap-3 border-b border-navy-100 p-4">
          <SearchInput
            label="Search name, PRN or email"
            value={search}
            onChange={(value) => {
              setSearch(value);
              setFilters({ ...filters, page: 1 });
            }}
          />
          <select aria-label="Department" className="input sm:w-64" value={filters.department} onChange={(event) => changeFilter('department', event.target.value)}>
            <option value="">All departments</option>
            {DEPARTMENTS.map((name) => <option key={name}>{name}</option>)}
          </select>
          <input aria-label="Graduation year" type="number" placeholder="Batch" className="input w-28" value={filters.graduationYear} onChange={(event) => changeFilter('graduationYear', event.target.value)} />
        </div>
        <AsyncContent state={students}>
          {(data) => (
            <>
              <DataTable caption="Students" columns={columns} rows={data.items} empty={<EmptyState title="No students found">Try another search or filter.</EmptyState>} />
              <Pagination {...data} noun="student" onChange={(page) => setFilters({ ...filters, page })} />
            </>
          )}
        </AsyncContent>
      </div>

      {dialog?.type === 'view' && <StudentDetails id={dialog.student._id} onClose={close} />}
      {dialog?.type === 'form' && <StudentForm student={dialog.student} onClose={close} onSaved={done} />}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Delete student?"
          confirmLabel="Delete student"
          onClose={close}
          onConfirm={async () => {
            await studentApi.remove(dialog.student._id);
            done('Student deleted.');
          }}
        >
          <p>
            This removes <strong>{dialog.student.name}</strong> and all of their applications and placement results.
            It cannot be undone. To only block the login, edit the student instead.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
