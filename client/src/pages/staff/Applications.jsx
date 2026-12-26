import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SampleTag, StatusBadge } from '../../components/Badges';
import DataTable, { Pagination } from '../../components/DataTable';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import { useToast } from '../../context/ToastContext';
import useDebounce from '../../hooks/useDebounce';
import useFetch from '../../hooks/useFetch';
import { applicationApi, driveApi } from '../../services/api';
import { APPLICATION_STATUSES } from '../../utils/constants';
import { formatDate, formatPackage } from '../../utils/format';

export default function Applications() {
  const toast = useToast();
  // The drive and status filters live in the address, so other pages can link here
  const [params, setParams] = useSearchParams();
  const drive = params.get('drive') || '';
  const status = params.get('status') || '';
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [savingId, setSavingId] = useState(null);
  const query = useDebounce(search);

  const drives = useFetch(() => driveApi.list(), []);
  const applications = useFetch(() => applicationApi.list({ drive, status, search: query, page }), [drive, status, query, page]);

  const setFilter = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setPage(1);
    setParams(next, { replace: true });
  };

  const changeStatus = async (application, next) => {
    setSavingId(application._id);
    try {
      await applicationApi.setStatus(application._id, next);
      toast(`${application.student.name} is now marked ${next}.`);
      await applications.reload();
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSavingId(null);
    }
  };

  const columns = [
    {
      header: 'Student',
      cell: ({ student, isDemo }) => (
        <>
          <span className="font-semibold text-navy-900">{student.name}</span>
          <SampleTag show={isDemo} />
          <span className="block text-sm text-slate-600">{student.profile.prn}, {student.profile.department}</span>
          {student.profile.resumeUrl && <a href={student.profile.resumeUrl} target="_blank" rel="noreferrer" className="link text-sm">Resume</a>}
        </>
      ),
    },
    { header: 'CGPA', cell: ({ student }) => student.profile.cgpa ?? 'Not added' },
    { header: 'Backlogs', cell: ({ student }) => student.profile.activeBacklogs },
    {
      header: 'Drive',
      cell: (application) => (
        <>
          <span className="block">{application.drive.title}</span>
          <span className="block text-sm text-slate-600">{application.drive.company?.name}, {formatPackage(application.drive.packageLpa)}</span>
        </>
      ),
    },
    { header: 'Applied on', cell: (application) => <span className="whitespace-nowrap">{formatDate(application.createdAt)}</span> },
    { header: 'Status', cell: (application) => <StatusBadge status={application.status} /> },
    {
      header: 'Change status',
      cell: (application) => (
        <select
          className="input w-auto py-1.5"
          aria-label={`Status of ${application.student.name} for ${application.drive.title}`}
          value={application.status}
          disabled={savingId === application._id}
          onChange={(event) => changeStatus(application, event.target.value)}
        >
          {APPLICATION_STATUSES.map((name) => <option key={name}>{name}</option>)}
        </select>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Applications" description="Students see a status change as soon as you make it." />
      <div className="panel">
        <div className="flex flex-wrap gap-3 border-b border-navy-100 p-4">
          <SearchInput
            label="Search student name or PRN"
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
          />
          <select aria-label="Drive" className="input sm:w-72" value={drive} onChange={(event) => setFilter('drive', event.target.value)}>
            <option value="">All drives</option>
            {drives.data?.items.map((item) => <option key={item._id} value={item._id}>{item.title}, {item.company?.name}</option>)}
          </select>
          <select aria-label="Status" className="input w-auto" value={status} onChange={(event) => setFilter('status', event.target.value)}>
            <option value="">All statuses</option>
            {APPLICATION_STATUSES.map((name) => <option key={name}>{name}</option>)}
          </select>
        </div>
        <AsyncContent state={applications}>
          {(data) => (
            <>
              <DataTable caption="Applications" columns={columns} rows={data.items} empty={<EmptyState title="No applications found">Try another drive, status or search.</EmptyState>} />
              <Pagination {...data} noun="application" onChange={setPage} />
            </>
          )}
        </AsyncContent>
      </div>
    </>
  );
}
