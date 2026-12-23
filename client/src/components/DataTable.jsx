import Button from './Button';

// A table on wide screens and a list of cards on phones.
// columns: [{ header, cell: (row) => content, align: 'right' }]
// The first column becomes the heading of each card.
export default function DataTable({ caption, columns, rows, empty }) {
  if (rows.length === 0) return empty;
  return (
    <table className="block w-full lg:table">
      <caption className="sr-only">{caption}</caption>
      <thead className="hidden lg:table-header-group">
        <tr className="border-b border-navy-200 bg-navy-50 text-left">
          {columns.map(({ header, align }) => (
            <th key={header} scope="col" className={`px-4 py-3 text-sm font-semibold text-navy-900 ${align === 'right' ? 'text-right' : ''}`}>
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="block divide-y divide-navy-100 lg:table-row-group">
        {rows.map((row) => (
          <tr key={row._id} className="block px-4 py-4 lg:table-row lg:p-0 lg:hover:bg-navy-50/50">
            {columns.map(({ header, cell, align }, index) => (
              <td
                key={header}
                className={
                  index === 0
                    ? 'block pb-2 lg:table-cell lg:px-4 lg:py-3'
                    : `flex items-center justify-between gap-6 py-1 lg:table-cell lg:px-4 lg:py-3 ${align === 'right' ? 'lg:text-right' : ''}`
                }
              >
                {index > 0 && <span className="shrink-0 text-sm text-slate-600 lg:hidden">{header}</span>}
                <div className={index === 0 ? '' : 'min-w-0 text-right lg:[text-align:inherit]'}>{cell(row)}</div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Pagination({ page, pages, total, noun, onChange }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-navy-100 px-4 py-3 text-sm">
      <p>{total} {noun}{total === 1 ? '' : 's'}</p>
      {pages > 1 && (
        <div className="flex items-center gap-3">
          <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
          <span>Page {page} of {pages}</span>
          <Button size="sm" variant="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
