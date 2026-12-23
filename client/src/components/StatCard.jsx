import { Link } from 'react-router-dom';

export default function StatCard({ label, value, note, icon: Icon, to }) {
  const content = (
    <>
      <span className="flex items-center justify-between gap-2 text-slate-600">
        {label}
        {Icon && <Icon className="size-5 shrink-0 text-navy-500" aria-hidden="true" />}
      </span>
      <span className="mt-2 block font-heading text-3xl font-bold text-navy-900">{value}</span>
      {note && <span className="mt-1 block text-sm text-slate-600">{note}</span>}
    </>
  );
  const classes = 'panel block p-4';
  return to ? (
    <Link to={to} className={`${classes} transition-colors hover:border-navy-500`}>{content}</Link>
  ) : (
    <div className={classes}>{content}</div>
  );
}
