import { ArrowRight } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import Button from '../../components/Button';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import { DepartmentTable } from '../../components/PlacementTables';
import useFetch from '../../hooks/useFetch';
import { publicApi } from '../../services/api';
import { COLLEGE } from '../../utils/constants';
import { formatDate, formatPackage, timeLeft } from '../../utils/format';

const steps = [
  ['Register', 'Create your account with your PRN and department.'],
  ['Complete your profile', 'Add your CGPA, backlogs and marks. Eligibility is checked against these.'],
  ['Apply to drives', 'Each open drive tells you whether you are eligible, and why not if you are not.'],
  ['Track your result', 'Follow every application from applied to shortlisted to selected.'],
];

// The cell's notice board: the drives that are open right now
function NoticeBoard({ drives }) {
  return (
    <section aria-labelledby="board-title" className="bg-navy-900 text-white">
      <div className="flex items-baseline justify-between gap-4 border-b border-navy-700 px-5 py-4 sm:px-7">
        <h2 id="board-title" className="text-xl text-white">Open placement drives</h2>
        <Link to="/login" className="text-sm whitespace-nowrap text-navy-100 underline underline-offset-4 hover:text-white">Log in to apply</Link>
      </div>
      {drives.length === 0 ? (
        <p className="px-5 py-12 text-navy-100 sm:px-7">No drives are open at the moment. New drives appear here as soon as they are announced.</p>
      ) : (
        <ul className="divide-y divide-navy-700">
          {drives.slice(0, 4).map((drive) => {
            const deadline = new Date(drive.deadline);
            return (
              <li key={drive._id} className="flex items-center gap-4 px-5 py-4 sm:px-7">
                <time dateTime={drive.deadline} aria-label={`Apply by ${formatDate(drive.deadline)}`} className="w-14 shrink-0 overflow-hidden rounded bg-white text-center text-navy-900">
                  <span className="block bg-brand-600 text-xs font-semibold text-white">
                    {deadline.toLocaleDateString('en-IN', { month: 'short' })}
                  </span>
                  <span className="block py-0.5 font-heading text-2xl font-bold">{deadline.getDate()}</span>
                </time>
                <div className="min-w-0 grow">
                  <p className="leading-snug font-semibold">{drive.title}</p>
                  <p className="text-sm text-navy-200">{drive.company?.name}, {drive.location}</p>
                </div>
                <p className="shrink-0 text-right">
                  <span className="block font-semibold">{formatPackage(drive.packageLpa)}</span>
                  <span className="block text-sm text-navy-200">{timeLeft(drive.deadline)}</span>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function Home() {
  const home = useOutletContext();
  const stats = useFetch(() => publicApi.stats(), []);

  return (
    <>
      <title>Training & Placement Cell | AISSMS College of Engineering, Pune</title>

      <section className="border-b border-navy-100">
        <div className="container-page grid items-stretch gap-8 py-10 lg:grid-cols-[1fr_1.05fr] lg:gap-12 lg:py-16">
          <div className="self-center">
            <h1 className="text-4xl leading-[1.1] font-bold sm:text-5xl">
              Campus placements at AISSMS College of Engineering
            </h1>
            <p className="mt-5 max-w-lg text-lg">
              See which companies are hiring, check whether you are eligible, apply, and follow your result.
              Run by the Training &amp; Placement Cell for students in Pune.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button to="/register" variant="accent">Register as a student</Button>
              <Button to="/login" variant="secondary">Log in</Button>
            </div>
          </div>
          <div className="min-h-80 overflow-hidden rounded-lg border-t-4 border-brand-600 bg-navy-900">
            {home.data ? (
              <NoticeBoard drives={home.data.drives} />
            ) : (
              <div className="h-full bg-white"><AsyncContent state={home} /></div>
            )}
          </div>
        </div>
      </section>

      {home.data && (
        <section aria-label="Placement figures" className="container-page py-10">
          <dl className="grid grid-cols-2 gap-y-8 lg:grid-cols-4 lg:divide-x lg:divide-navy-200">
            {[
              ['Students placed', `${home.data.summary.placed} of ${home.data.summary.students}`],
              ['Offers made', home.data.summary.offers],
              ['Highest package', formatPackage(home.data.summary.highestLpa)],
              ['Average package', formatPackage(home.data.summary.averageLpa)],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse pr-4 lg:px-6 lg:first:pl-0">
                <dt className="text-slate-600">{label}</dt>
                <dd className="font-heading text-3xl font-bold text-navy-900 sm:text-4xl">{value}</dd>
              </div>
            ))}
          </dl>
          {home.data.hasSampleData && <p className="mt-6 text-sm text-slate-600">Sample figures, not official placement results.</p>}
        </section>
      )}

      <section className="bg-navy-50 py-14">
        <div className="container-page">
          <h2 className="text-3xl">From registration to offer</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([title, text], index) => (
              <li key={title} className="border-t-2 border-navy-800 pt-4">
                <h3 className="text-xl">{index + 1}. {title}</h3>
                <p className="mt-2">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page grid gap-12 py-14 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h2 className="mb-5 text-3xl">Placements by department</h2>
          <AsyncContent state={stats}>{(data) => <DepartmentTable rows={data.byDepartment} />}</AsyncContent>
          <Link to="/statistics" className="link mt-5 inline-flex items-center gap-2">
            All placement statistics <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div>
          <h2 className="mb-5 text-3xl">Notices</h2>
          {home.data?.announcements.length === 0 && <EmptyState title="No notices yet" />}
          <ul className="space-y-6">
            {home.data?.announcements.map((notice) => (
              <li key={notice._id} className="border-l-4 border-brand-600 pl-4">
                <h3 className="text-lg leading-snug">{notice.title}</h3>
                <p className="mt-1 whitespace-pre-line">{notice.message}</p>
                <p className="mt-1 text-sm text-slate-600">{formatDate(notice.createdAt)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-navy-100 py-14">
        <div className="container-page flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-3xl">Hiring from {COLLEGE.name}?</h2>
            <p className="mt-2">Call the college and ask for the Training &amp; Placement Cell to plan a campus drive.</p>
          </div>
          <a href={COLLEGE.phoneLink} className="font-heading text-2xl font-bold text-navy-900 underline decoration-brand-600 underline-offset-8">{COLLEGE.phone}</a>
        </div>
      </section>
    </>
  );
}
