import { Award } from 'lucide-react';
import { StatusBadge } from '../../components/Badges';
import Button from '../../components/Button';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import PageHeader from '../../components/PageHeader';
import useFetch from '../../hooks/useFetch';
import { applicationApi } from '../../services/api';
import { formatDate, formatPackage, plural } from '../../utils/format';

export default function PlacementStatus() {
  const applications = useFetch(() => applicationApi.mine(), []);

  return (
    <>
      <PageHeader title="Placement status" description="Your offers, and the progress of each application." />
      <AsyncContent state={applications}>
        {({ items }) => {
          const offers = items.filter((item) => item.status === 'Selected');
          const waiting = items.filter((item) => item.status === 'Applied' || item.status === 'Shortlisted').length;
          return (
            <div className="space-y-8">
              <section className="rounded-lg border-t-4 border-brand-600 bg-navy-900 p-6 text-navy-100">
                <h2 className="flex items-center gap-3 text-2xl text-white">
                  <Award className="size-7" aria-hidden="true" />
                  {offers.length > 0 ? `You are placed, with ${plural(offers.length, 'offer')}` : 'No offers yet'}
                </h2>
                {offers.length > 0 ? (
                  <ul className="mt-4 divide-y divide-navy-700">
                    {offers.map(({ _id, drive, history }) => (
                      <li key={_id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
                        <span>
                          <span className="block text-lg font-semibold text-white">{drive.company?.name}</span>{drive.title}
                        </span>
                        <span className="sm:text-right">
                          <span className="block text-lg font-semibold text-white">{formatPackage(drive.packageLpa)}</span>
                          Selected on {formatDate(history.at(-1).changedAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2">{waiting > 0 ? `${plural(waiting, 'application')} still in progress.` : 'Apply to an open drive to get started.'}</p>
                )}
              </section>

              <section>
                <h2 className="mb-4 text-2xl">Placement history</h2>
                {items.length === 0 ? (
                  <div className="panel">
                    <EmptyState title="Nothing here yet"><Button to="/student/drives" className="mt-4">See available drives</Button></EmptyState>
                  </div>
                ) : (
                  <ul className="space-y-4">
                    {items.map(({ _id, drive, status, history }) => (
                      <li key={_id} className="panel p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="text-lg">{drive.title}</h3>
                            <p className="text-sm text-slate-600">{drive.company?.name}, {formatPackage(drive.packageLpa)}</p>
                          </div>
                          <StatusBadge status={status} />
                        </div>
                        <ol className="mt-4 flex flex-col gap-3 sm:flex-row sm:gap-0">
                          {history.map((entry, index) => (
                            <li key={entry.changedAt + entry.status} className="border-l-2 border-navy-700 pl-3 sm:min-w-40 sm:border-t-2 sm:border-l-0 sm:pt-2 sm:pl-0">
                              <span className={index === history.length - 1 ? 'font-semibold text-navy-900' : ''}>{entry.status}</span>
                              <span className="block text-sm text-slate-600">{formatDate(entry.changedAt)}</span>
                            </li>
                          ))}
                        </ol>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          );
        }}
      </AsyncContent>
    </>
  );
}
