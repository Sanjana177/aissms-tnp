import { Award, BriefcaseBusiness, ClipboardList, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/Button';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import { announcementApi, driveApi, statsApi } from '../../services/api';
import { formatDate, formatPackage, timeLeft } from '../../utils/format';

export default function StudentOverview() {
  const { user } = useAuth();
  const stats = useFetch(() => statsApi.student(), []);
  const drives = useFetch(() => driveApi.list(), []);
  const announcements = useFetch(() => announcementApi.list(), []);

  return (
    <>
      <PageHeader title="Overview" description={`Welcome, ${user.name}.`} />

      {user.profile.cgpa === null && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border-l-4 border-brand-600 bg-white p-5">
          <p><strong className="text-navy-900">Add your CGPA to start applying.</strong> Eligibility is checked against your academic details.</p>
          <Button to="/student/profile">Complete profile</Button>
        </div>
      )}

      <AsyncContent state={stats}>
        {(data) => (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="You can apply to" value={data.eligibleToApply} note={`of ${data.openDrives} open drives`} icon={BriefcaseBusiness} to="/student/drives" />
            <StatCard label="Applications" value={data.applications} note="sent so far" icon={ClipboardList} to="/student/applications" />
            <StatCard label="Shortlisted" value={data.shortlisted} note="awaiting a result" icon={Star} to="/student/status" />
            <StatCard label="Selected" value={data.selected} note={data.selected === 1 ? 'offer' : 'offers'} icon={Award} to="/student/status" />
          </div>
        )}
      </AsyncContent>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <section className="panel p-5">
          <h2 className="text-xl">Drives you can apply to</h2>
          <AsyncContent state={drives}>
            {({ items }) => {
              const open = items.filter((drive) => drive.eligible && !drive.application);
              if (open.length === 0) {
                return <EmptyState title="Nothing to apply to right now"><Link className="link" to="/student/drives">See all open drives</Link></EmptyState>;
              }
              return (
                <ul className="mt-2 divide-y divide-navy-100">
                  {open.slice(0, 4).map((drive) => (
                    <li key={drive._id} className="flex items-center justify-between gap-4 py-3">
                      <div>
                        <Link to={`/student/drives/${drive._id}`} className="font-semibold text-navy-900 hover:underline">{drive.title}</Link>
                        <p className="text-sm text-slate-600">{drive.company?.name}, {formatPackage(drive.packageLpa)}</p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold">{timeLeft(drive.deadline)}</p>
                    </li>
                  ))}
                </ul>
              );
            }}
          </AsyncContent>
        </section>
        <section className="panel p-5">
          <h2 className="text-xl">Latest announcements</h2>
          <AsyncContent state={announcements}>
            {({ items }) =>
              items.length === 0 ? (
                <EmptyState title="No announcements yet" />
              ) : (
                <ul className="mt-2 divide-y divide-navy-100">
                  {items.slice(0, 4).map((item) => (
                    <li key={item._id} className="py-3">
                      <Link to="/student/announcements" className="font-semibold text-navy-900 hover:underline">{item.title}</Link>
                      <p className="text-sm text-slate-600">{formatDate(item.createdAt)}</p>
                    </li>
                  ))}
                </ul>
              )
            }
          </AsyncContent>
        </section>
      </div>
    </>
  );
}
