import { Link } from 'react-router-dom';
import { StatusBadge } from '../../components/Badges';
import Button from '../../components/Button';
import DataTable from '../../components/DataTable';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import PageHeader from '../../components/PageHeader';
import useFetch from '../../hooks/useFetch';
import { applicationApi } from '../../services/api';
import { formatDate, formatDateTime, formatPackage } from '../../utils/format';

const columns = [
  {
    header: 'Drive',
    cell: ({ drive }) => (
      <>
        <Link to={`/student/drives/${drive._id}`} className="font-semibold text-navy-900 hover:underline">{drive.title}</Link>
        <span className="block text-sm text-slate-600">{drive.company?.name}</span>
      </>
    ),
  },
  { header: 'Package', cell: ({ drive }) => formatPackage(drive.packageLpa) },
  { header: 'Applied on', cell: (application) => formatDate(application.createdAt) },
  { header: 'Drive date', cell: ({ drive }) => formatDateTime(drive.driveDate) },
  { header: 'Status', cell: (application) => <StatusBadge status={application.status} /> },
];

export default function StudentApplications() {
  const applications = useFetch(() => applicationApi.mine(), []);
  return (
    <>
      <PageHeader title="My applications" description="Every drive you have applied to." />
      <div className="panel">
        <AsyncContent state={applications}>
          {({ items }) => (
            <DataTable
              caption="My applications"
              columns={columns}
              rows={items}
              empty={
                <EmptyState title="You have not applied yet">
                  <Button to="/student/drives" className="mt-4">See available drives</Button>
                </EmptyState>
              }
            />
          )}
        </AsyncContent>
      </div>
    </>
  );
}
