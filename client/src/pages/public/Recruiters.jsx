import { ExternalLink } from 'lucide-react';
import { SampleTag } from '../../components/Badges';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import PageHeader from '../../components/PageHeader';
import useFetch from '../../hooks/useFetch';
import { publicApi } from '../../services/api';
import { formatPackage, plural } from '../../utils/format';

export default function Recruiters() {
  const companies = useFetch(() => publicApi.companies(), []);

  return (
    <div className="container-page py-12">
      <PageHeader title="Recruiters" description="Companies that hire through the Training & Placement Cell." />
      <AsyncContent state={companies}>
        {({ items }) =>
          items.length === 0 ? (
            <EmptyState title="No companies listed yet">Companies appear here once the cell adds them.</EmptyState>
          ) : (
            <ul className="divide-y divide-navy-100 border-y border-navy-100">
              {items.map((company) => (
                <li key={company._id} className="grid gap-x-8 gap-y-2 py-6 md:grid-cols-[1fr_1.6fr_auto]">
                  <div>
                    <h2 className="text-xl">{company.name}<SampleTag show={company.isDemo} /></h2>
                    <p className="text-slate-600">{company.industry}, {company.location}</p>
                  </div>
                  <div>
                    <p>{company.description}</p>
                    {company.website && (
                      <a href={company.website} target="_blank" rel="noreferrer" className="link mt-1 inline-flex items-center gap-1.5">
                        Website <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  <p className="md:w-36 md:text-right">
                    <span className="font-semibold text-navy-900">{plural(company.drives, 'drive')}</span>
                    {company.highestLpa !== null && (
                      <span className="text-sm text-slate-600 md:block"> up to {formatPackage(company.highestLpa)}</span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          )
        }
      </AsyncContent>
    </div>
  );
}
