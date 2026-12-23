import { Check, CircleDot, Clock, Lock, Star, X } from 'lucide-react';

const styles = {
  Applied: ['bg-navy-100 text-navy-800', CircleDot],
  Shortlisted: ['bg-amber-100 text-amber-900', Star],
  Selected: ['bg-emerald-100 text-emerald-900', Check],
  Rejected: ['bg-slate-200 text-slate-700', X],
  Open: ['bg-emerald-100 text-emerald-900', Check],
  Closed: ['bg-slate-200 text-slate-700', Lock],
  'Deadline passed': ['bg-amber-100 text-amber-900', Clock],
  Active: ['bg-emerald-100 text-emerald-900', Check],
  Inactive: ['bg-slate-200 text-slate-700', Lock],
  Placed: ['bg-emerald-100 text-emerald-900', Check],
};

export function StatusBadge({ status }) {
  const [color, Icon] = styles[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-sm font-semibold whitespace-nowrap ${color}`}>
      <Icon className="size-3.5" aria-hidden="true" />
      {status}
    </span>
  );
}

// Marks records that came from the seed script
export function DemoTag({ show }) {
  if (!show) return null;
  return (
    <span className="ml-2 inline-block rounded border border-dashed border-slate-400 px-1.5 align-middle text-xs font-normal text-slate-600">
      Demo
    </span>
  );
}
