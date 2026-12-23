import { CircleAlert, LoaderCircle } from 'lucide-react';
import Button from './Button';

export function Loader({ label = 'Loading' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 px-4 py-16 text-slate-600">
      <LoaderCircle className="size-6 animate-spin text-navy-600" aria-hidden="true" />
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 px-4 py-14 text-center">
      <CircleAlert className="size-8 text-brand-600" aria-hidden="true" />
      <p className="max-w-md">{message}</p>
      {onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="px-4 py-12 text-center">
      <p className="font-heading text-lg font-semibold text-navy-900">{title}</p>
      {children && <div className="mx-auto mt-1 max-w-md text-slate-600">{children}</div>}
    </div>
  );
}

// Shows the loader or the error of useFetch, and the page once data is there
export function AsyncContent({ state, children }) {
  if (state.error) return <ErrorState message={state.error} onRetry={state.reload} />;
  if (!state.data) return <Loader />;
  return children(state.data);
}
