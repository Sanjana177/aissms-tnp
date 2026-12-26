import { Award, BriefcaseBusiness, Building2, UserCog, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../../components/Badges';
import Button from '../../components/Button';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import { statsApi } from '../../services/api';
import { APPLICATION_STATUSES } from '../../utils/constants';
import { formatDate, formatPackage, timeLeft } from '../../utils/format';
import SampleDataPanel from './SampleDataPanel';

export default function StaffOverview() {
  const { user } = useAuth();
  const base = `/${user.role}`;
  const isAdmin = user.role === 'admin';
  const overview = useFetch(() => statsApi.overview(), []);

  return (
    <>
      <PageHeader title="Overview" description={`Welcome, ${user.name}.`}>
        <Button to={`${base}/drives`} variant="secondary">Manage drives</Button>
      </PageHeader>
      <AsyncContent state={overview}>
        {({ summary, applicationsByStatus, closingSoon, recentApplications }) => (
          <div className="space-y-6">
            <div className={`grid grid-cols-2 gap-4 ${isAdmin ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
              <StatCard label="Students" value={summary.students} note="registered" icon={Users} to={`${base}/students`} />
              {isAdmin && <StatCard label="TPOs" value={summary.tpos} note="accounts" icon={UserCog} to="/admin/tpos" />}
              <StatCard label="Companies" value={summary.companies} note="listed" icon={Building2} to={`${base}/companies`} />
              <StatCard label="Open drives" value={summary.openDrives} note={`of ${summary.drives} in total`} icon={BriefcaseBusiness} to={`${base}/drives`} />
              <StatCard label="Placed" value={summary.placed} note={`${summary.placementRate}% of students`} icon={Award} to={`${base}/${isAdmin ? 'reports' : 'statistics'}`} />
            </div>

            <section className="panel p-5">
              <h2 className="text-xl">Applications by status</h2>
              <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {APPLICATION_STATUSES.map((status) => (
                  <li key={status}>
                    <Link to={`${base}/applications?status=${status}`} className="block rounded border-t-2 border-navy-200 pt-3 hover:border-navy-700">
                      <span className="block font-heading text-2xl font-bold text-navy-900">{applicationsByStatus[status] || 0}</span>
                      <StatusBadge status={status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="panel p-5">
                <h2 className="text-xl">Next deadlines</h2>
                {closingSoon.length === 0 && <EmptyState title="No open drives" />}
                <ul className="mt-2 divide-y divide-navy-100">
                  {closingSoon.map((drive) => (
                    <li key={drive._id} className="flex items-center justify-between gap-4 py-3">
                      <div>
                        <Link to={`${base}/applications?drive=${drive._id}`} className="font-semibold text-navy-900 hover:underline">{drive.title}</Link>
                        <p className="text-sm text-slate-600">{drive.company?.name}, {formatPackage(drive.packageLpa)}</p>
                      </div>
                      <p className="shrink-0 text-right text-sm">
                        <span className="block font-semibold">{timeLeft(drive.deadline)}</span>{formatDate(drive.deadline)}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="panel p-5">
                <h2 className="text-xl">Latest applications</h2>
                {recentApplications.length === 0 && <EmptyState title="No applications yet" />}
                <ul className="mt-2 divide-y divide-navy-100">
                  {recentApplications.map((application) => (
                    <li key={application._id} className="flex items-center justify-between gap-4 py-3">
                      <div>
                        <p className="font-semibold text-navy-900">{application.student?.name}</p>
                        <p className="text-sm text-slate-600">{application.drive?.title}, {application.drive?.company?.name}</p>
                      </div>
                      <StatusBadge status={application.status} />
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        )}
      </AsyncContent>
      {isAdmin && <SampleDataPanel onChanged={overview.reload} />}
    </>
  );
}
