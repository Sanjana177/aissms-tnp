import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AsyncContent } from '../../components/Feedback';
import PageHeader from '../../components/PageHeader';
import { CompanyOffersTable, DepartmentTable, YearFilter } from '../../components/PlacementTables';
import useFetch from '../../hooks/useFetch';
import { publicApi } from '../../services/api';
import { formatPackage } from '../../utils/format';

export default function Statistics() {
  const home = useOutletContext();
  const [year, setYear] = useState('');
  const stats = useFetch(() => publicApi.stats({ graduationYear: year }), [year]);

  return (
    <div className="container-page py-12">
      <PageHeader title="Placement statistics" description={home.data?.hasSampleData ? 'Sample figures, not official placement results.' : 'Counted from the selections recorded in this portal.'}>
        <YearFilter years={stats.data?.years || []} value={year} onChange={setYear} />
      </PageHeader>
      <AsyncContent state={stats}>
        {({ summary, byDepartment, byCompany }) => (
          <>
            <dl className="grid grid-cols-2 gap-y-8 border-y border-navy-200 py-8 lg:grid-cols-4">
              {[
                ['Students placed', `${summary.placementRate}%`, `${summary.placed} of ${summary.students} registered`],
                ['Offers made', summary.offers, 'A student can receive more than one'],
                ['Highest package', formatPackage(summary.highestLpa), 'Lakh rupees per year'],
                ['Average package', formatPackage(summary.averageLpa), 'Across all offers'],
              ].map(([label, value, note]) => (
                <div key={label} className="pr-4">
                  <dt className="font-semibold text-slate-800">{label}</dt>
                  <dd>
                    <span className="block font-heading text-3xl font-bold text-navy-900 sm:text-4xl">{value}</span>
                    <span className="text-sm text-slate-600">{note}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-12 grid gap-12 lg:grid-cols-[1.6fr_1fr]">
              <section>
                <h2 className="mb-3 text-2xl">By department</h2>
                <DepartmentTable rows={byDepartment} />
              </section>
              <section>
                <h2 className="mb-3 text-2xl">By company</h2>
                <CompanyOffersTable rows={byCompany} />
              </section>
            </div>
          </>
        )}
      </AsyncContent>
    </div>
  );
}
