import { formatPackage } from '../utils/format';
import { EmptyState } from './Feedback';

// Share of registered students placed in each department. The numbers are
// written beside every bar, so the bar is never the only way to read them.
export function DepartmentTable({ rows }) {
  if (rows.length === 0) return <EmptyState title="No students registered for this batch" />;
  return (
    <table className="w-full">
      <caption className="sr-only">Students placed in each department</caption>
      <thead>
        <tr className="border-b border-navy-200 text-left text-sm text-slate-600">
          <th scope="col" className="py-2 pr-4 font-semibold">Department</th>
          <th scope="col" className="hidden w-2/5 py-2 pr-4 font-semibold sm:table-cell">Share placed</th>
          <th scope="col" className="py-2 text-right font-semibold whitespace-nowrap">Placed / registered</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-navy-100">
        {rows.map((row) => (
          <tr key={row.department} title={`${row.department}: ${row.placed} of ${row.students} placed (${row.rate}%)`}>
            <th scope="row" className="py-3 pr-4 text-left font-semibold text-navy-900">{row.department}</th>
            <td className="hidden py-3 pr-4 sm:table-cell">
              <span className="flex items-center gap-3">
                <span className="h-2.5 grow bg-navy-100">
                  <span className="block h-full rounded-r bg-navy-700" style={{ width: `${row.rate}%` }} />
                </span>
                <span className="w-12 text-right text-sm tabular-nums">{row.rate}%</span>
              </span>
            </td>
            <td className="py-3 text-right tabular-nums">{row.placed} / {row.students}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function CompanyOffersTable({ rows }) {
  if (rows.length === 0) return <EmptyState title="No offers recorded yet" />;
  return (
    <table className="w-full">
      <caption className="sr-only">Offers made by each company</caption>
      <thead>
        <tr className="border-b border-navy-200 text-left text-sm text-slate-600">
          <th scope="col" className="py-2 pr-4 font-semibold">Company</th>
          <th scope="col" className="py-2 pr-4 text-right font-semibold">Offers</th>
          <th scope="col" className="py-2 text-right font-semibold">Highest</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-navy-100">
        {rows.map((row) => (
          <tr key={row.company}>
            <th scope="row" className="py-3 pr-4 text-left font-semibold text-navy-900">{row.company}</th>
            <td className="py-3 pr-4 text-right tabular-nums">{row.offers}</td>
            <td className="py-3 text-right whitespace-nowrap tabular-nums">{formatPackage(row.highestLpa)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function YearFilter({ years, value, onChange }) {
  return (
    <label className="flex items-center gap-2 font-semibold text-slate-800">
      Batch
      <select className="input w-auto font-normal" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All years</option>
        {years.map((year) => <option key={year} value={year}>{year}</option>)}
      </select>
    </label>
  );
}
