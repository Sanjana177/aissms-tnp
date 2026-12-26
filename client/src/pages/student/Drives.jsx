import { CircleCheck, CircleX } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SampleTag, StatusBadge } from '../../components/Badges';
import Button from '../../components/Button';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import useFetch from '../../hooks/useFetch';
import { driveApi } from '../../services/api';
import { formatPackage, timeLeft } from '../../utils/format';

export default function StudentDrives() {
  const drives = useFetch(() => driveApi.list(), []);
  const [search, setSearch] = useState('');
  const [eligibleOnly, setEligibleOnly] = useState(false);

  const matches = (drive) =>
    `${drive.title} ${drive.company?.name}`.toLowerCase().includes(search.trim().toLowerCase()) &&
    (!eligibleOnly || drive.eligible);

  return (
    <>
      <PageHeader title="Available drives" description="Drives that are open for applications, nearest deadline first." />
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <SearchInput label="Search role or company" value={search} onChange={setSearch} />
        <label className="flex items-center gap-2 font-semibold text-slate-800">
          <input type="checkbox" className="size-4 accent-navy-800" checked={eligibleOnly} onChange={(event) => setEligibleOnly(event.target.checked)} />
          Only drives I am eligible for
        </label>
      </div>
      <div className="panel">
        <AsyncContent state={drives}>
          {({ items }) => {
            const visible = items.filter(matches);
            if (visible.length === 0) {
              return <EmptyState title="No drives to show">{items.length === 0 ? 'No drives are open right now. Check the announcements for upcoming ones.' : 'Change the search or the filter.'}</EmptyState>;
            }
            return (
              <ul className="divide-y divide-navy-100">
                {visible.map((drive) => (
                  <li key={drive._id} className="grid gap-4 p-5 md:grid-cols-[1.6fr_1fr_auto] md:items-center">
                    <div>
                      <h2 className="text-xl"><Link to={`/student/drives/${drive._id}`} className="hover:underline">{drive.title}</Link><SampleTag show={drive.isDemo} /></h2>
                      <p>{drive.company?.name}, {drive.location}</p>
                      <p className="mt-2 flex items-start gap-2 text-sm">
                        {drive.eligible ? (
                          <><CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden="true" /> You are eligible</>
                        ) : (
                          <><CircleX className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true" /> Not eligible: {drive.reasons.join('. ')}</>
                        )}
                      </p>
                    </div>
                    <p>
                      <span className="block font-heading text-xl font-bold text-navy-900">{formatPackage(drive.packageLpa)}</span>
                      <span className="text-sm text-slate-600">{drive.jobType}. {timeLeft(drive.deadline)}</span>
                    </p>
                    <div className="flex items-center gap-3 md:w-44 md:flex-col md:items-end">
                      {drive.application && <StatusBadge status={drive.application.status} />}
                      <Button to={`/student/drives/${drive._id}`} variant={drive.eligible && !drive.application ? 'primary' : 'secondary'}>
                        {drive.eligible && !drive.application ? 'View and apply' : 'View details'}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            );
          }}
        </AsyncContent>
      </div>
    </>
  );
}
