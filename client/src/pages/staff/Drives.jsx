import { Lock, LockOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SampleTag, StatusBadge } from '../../components/Badges';
import Button from '../../components/Button';
import DataTable from '../../components/DataTable';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import { ConfirmDialog } from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useFetch from '../../hooks/useFetch';
import { driveApi } from '../../services/api';
import { driveState, formatDateTime, formatPackage, plural } from '../../utils/format';
import DriveForm from './DriveForm';

export default function Drives() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const toast = useToast();
  const drives = useFetch(() => driveApi.list(), []);
  const [search, setSearch] = useState('');
  const [state, setState] = useState('');
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const done = (message) => {
    close();
    toast(message);
    drives.reload();
  };

  const reopen = async (drive) => {
    // The old deadline has usually passed, so ask for a new one in the form
    if (new Date(drive.deadline) <= new Date()) {
      setDialog({ type: 'form', drive: { ...drive, status: 'Open', deadline: '' } });
      return;
    }
    try {
      await driveApi.setStatus(drive._id, 'Open');
      done('Drive reopened.');
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  const matches = (drive) =>
    `${drive.title} ${drive.company?.name}`.toLowerCase().includes(search.trim().toLowerCase()) &&
    (!state || driveState(drive) === state);

  const columns = [
    {
      header: 'Drive',
      cell: (drive) => (
        <>
          <span className="font-semibold text-navy-900">{drive.title}</span>
          <SampleTag show={drive.isDemo} />
          <span className="block text-sm text-slate-600">{drive.company?.name}, {drive.location}</span>
        </>
      ),
    },
    { header: 'Package', cell: (drive) => <span className="whitespace-nowrap">{formatPackage(drive.packageLpa)}</span> },
    {
      header: 'Eligibility',
      cell: ({ eligibility }) => (
        <span className="text-sm" title={eligibility.departments.join(', ')}>
          CGPA {eligibility.minCgpa}+, {plural(eligibility.maxBacklogs, 'backlog')}
          <span className="block">{plural(eligibility.departments.length, 'department')}, {eligibility.graduationYears.join(', ')}</span>
        </span>
      ),
    },
    { header: 'Deadline', cell: (drive) => <span className="text-sm">{formatDateTime(drive.deadline)}</span> },
    { header: 'Status', cell: (drive) => <StatusBadge status={driveState(drive)} /> },
    {
      header: 'Applicants',
      cell: (drive) => (
        <Link to={`/${user.role}/applications?drive=${drive._id}`} className="link" aria-label={`View applicants for ${drive.title}`}>
          {drive.applicationCount}
        </Link>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (drive) => (
        <span className="inline-flex gap-1">
          <Button size="sm" variant="ghost" icon={Pencil} aria-label={`Edit ${drive.title}`} onClick={() => setDialog({ type: 'form', drive })} />
          {drive.status === 'Open' ? (
            <Button size="sm" variant="ghost" icon={Lock} aria-label={`Close ${drive.title}`} title="Close drive" onClick={() => setDialog({ type: 'close', drive })} />
          ) : (
            <Button size="sm" variant="ghost" icon={LockOpen} aria-label={`Reopen ${drive.title}`} title="Reopen drive" onClick={() => reopen(drive)} />
          )}
          {isAdmin && <Button size="sm" variant="ghost" icon={Trash2} aria-label={`Delete ${drive.title}`} onClick={() => setDialog({ type: 'delete', drive })} />}
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Placement drives" description="Set the job details, eligibility and deadline of each drive.">
        <Button icon={Plus} onClick={() => setDialog({ type: 'form' })}>Create drive</Button>
      </PageHeader>
      <div className="panel">
        <div className="flex flex-wrap gap-3 border-b border-navy-100 p-4">
          <SearchInput label="Search role or company" value={search} onChange={setSearch} />
          <select aria-label="Status" className="input w-auto" value={state} onChange={(event) => setState(event.target.value)}>
            <option value="">All statuses</option>
            <option>Open</option>
            <option>Deadline passed</option>
            <option>Closed</option>
          </select>
        </div>
        <AsyncContent state={drives}>
          {({ items }) => (
            <DataTable caption="Placement drives" columns={columns} rows={items.filter(matches)} empty={<EmptyState title="No drives found">Create a drive, or change the search.</EmptyState>} />
          )}
        </AsyncContent>
      </div>

      {dialog?.type === 'form' && <DriveForm drive={dialog.drive} onClose={close} onSaved={done} />}
      {dialog?.type === 'close' && (
        <ConfirmDialog
          title="Close this drive?"
          confirmLabel="Close drive"
          onClose={close}
          onConfirm={async () => {
            await driveApi.setStatus(dialog.drive._id, 'Closed');
            done('Drive closed.');
          }}
        >
          <p>Students can no longer apply to <strong>{dialog.drive.title}</strong>. You can still update the applications you have received.</p>
        </ConfirmDialog>
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Delete placement drive?"
          confirmLabel="Delete drive"
          onClose={close}
          onConfirm={async () => {
            await driveApi.remove(dialog.drive._id);
            done('Placement drive deleted.');
          }}
        >
          <p><strong>{dialog.drive.title}</strong> will be removed. A drive that students have applied to can only be closed.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
