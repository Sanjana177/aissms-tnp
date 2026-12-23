// Shows src/assets/aissms-logo.(svg|png|jpg|webp) if that file exists.
// Without a file it shows a box marked LOGO. See src/assets/README.md.
const files = import.meta.glob('../assets/aissms-logo.{svg,png,jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const logoUrl = Object.values(files)[0];

export default function Logo({ onDark = false, compact = false }) {
  return (
    <span className="flex items-center gap-3">
      {logoUrl ? (
        <img src={logoUrl} alt="" className="size-12 shrink-0 rounded bg-white object-contain" />
      ) : (
        <span
          title="Placeholder for the official AISSMS logo"
          className={`grid size-12 shrink-0 place-items-center rounded border-2 border-dashed text-[0.65rem] font-bold ${
            onDark ? 'border-navy-300 text-navy-200' : 'border-navy-300 text-navy-600'
          }`}
        >
          LOGO
        </span>
      )}
      <span className="leading-tight">
        <span className={`block font-heading text-lg font-bold ${onDark ? 'text-white' : 'text-navy-900'}`}>
          {compact ? 'AISSMS COE' : 'AISSMS College of Engineering'}
        </span>
        <span className={`block text-sm ${onDark ? 'text-navy-200' : 'text-slate-600'}`}>
          {compact ? 'Placement portal' : 'Training & Placement Cell, Pune'}
        </span>
      </span>
    </span>
  );
}
