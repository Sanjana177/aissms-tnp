import { formatDate } from '../utils/format';
import { SampleTag } from './Badges';

// actions(item) adds buttons to an announcement, for the staff page
export default function AnnouncementList({ items, actions }) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item._id} className="panel p-5">
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-xl">{item.title}<SampleTag show={actions && item.isDemo} /></h2>
            {actions?.(item)}
          </div>
          <p className="mt-2 max-w-prose whitespace-pre-line">{item.message}</p>
          <p className="mt-3 text-sm text-slate-600">{item.author?.name || 'TnP cell'}, {formatDate(item.createdAt)}</p>
        </li>
      ))}
    </ul>
  );
}
