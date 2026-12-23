import { Search } from 'lucide-react';

export default function SearchInput({ label, value, onChange }) {
  return (
    <label className="relative block min-w-0 grow sm:max-w-sm">
      <span className="sr-only">{label}</span>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
      <input type="search" className="input pl-9" placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
