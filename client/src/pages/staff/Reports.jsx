import { useState } from 'react';
import DataTable from '../../components/DataTable';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import PageHeader from '../../components/PageHeader';
import { CompanyOffersTable, DepartmentTable, YearFilter } from '../../components/PlacementTables';
import StatCard from '../../components/StatCard';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import { statsApi } from '../../services/api';
import { formatPackage } from '../../utils/format';

const offerColumns = [
  {
    header: 'Student',
    cell: ({ student }) => (
      <>
        <span className="font-semibold text-navy-900">{student.name}</span>
        <span className="block text-sm text-slate-600">{student.profile.prn}</span>
      </>
    ),
  },
  { header: 'Department', cell: ({ student }) => student.profile.department },
  { header: 'Batch', cell: ({ student }) => student.profile.graduationYear },
  { header: 'Company', cell: (offer) => offer.company },
  { header: 'Role', cell: (offer) => offer.role },
  { header: 'Package', align: 'right', cell: (offer) => <span className="whitespace-nowrap">{formatPackage(offer.packageLpa)}</span> },
];

export default function Reports() {
  const isAdmin = useAuth().user.role === 'admin';
  const [year, setYear] = useState('');
  const report = useFetch(() => statsApi.placements({ graduationYear: year }), [year]);

  return (
    <>
      <PageHeader title={isAdmin ? 'Placement reports' : 'Placement statistics'} description="Counted from applications marked Selected.">
        <YearFilter years={report.data?.years || []} value={year} onChange={setYear} />
      </PageHeader>
      <AsyncContent state={report}>
        {({ summary, byDepartment, byCompany, offers }) => (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard label="Students placed" value={`${summary.placementRate}%`} note={`${summary.placed} of ${summary.students} registered`} />
              <StatCard label="Offers made" value={summary.offers} note="including second offers" />
              <StatCard label="Highest package" value={formatPackage(summary.highestLpa)} />
              <StatCard label="Average package" value={formatPackage(summary.averageLpa)} note="across all offers" />
            </div>
            <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
              <section className="panel p-5">
                <h2 className="mb-2 text-xl">By department</h2>
                <DepartmentTable rows={byDepartment} />
              </section>
              <section className="panel p-5">
                <h2 className="mb-2 text-xl">By company</h2>
                <CompanyOffersTable rows={byCompany} />
              </section>
            </div>
            <section className="panel">
              <h2 className="p-5 text-xl">Selected students</h2>
              <DataTable caption="Selected students" columns={offerColumns} rows={offers} empty={<EmptyState title="No selections yet">Mark an application as Selected to see it here.</EmptyState>} />
            </section>
          </div>
        )}
      </AsyncContent>
    </>
  );
}
