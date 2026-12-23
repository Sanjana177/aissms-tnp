import PageHeader from '../../components/PageHeader';
import { COLLEGE, DEPARTMENTS } from '../../utils/constants';

// Based on the college profile and placement pages of aissmscoe.com
const training = [
  ['Aptitude and reasoning', 'Pre-placement training each semester in quantitative aptitude and logical reasoning.'],
  ['Coding practice', 'Competitive coding boot camps for the technology branches.'],
  ['Resume building', 'Sessions on presenting projects, marks and internships clearly.'],
  ['Mock interviews', 'Practice interviews and group discussions with industry experts and alumni, followed by feedback.'],
  ['Internships', 'Coordination of industrial internships before the final year, which can lead to pre-placement offers.'],
];

export default function About() {
  return (
    <div className="container-page py-12">
      <PageHeader title="About the Training & Placement Cell" />
      <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="max-w-prose space-y-4 text-lg">
            <p>
              The Training &amp; Placement Cell connects students of {COLLEGE.name} with employers. It prepares
              students for recruitment, invites companies to the campus and coordinates each drive until the results are out.
            </p>
            <p>
              The college was established in 1992 by the All India Shri Shivaji Memorial Society, which was founded in 1917.
              Its vision is &ldquo;Service to society through quality education.&rdquo;
            </p>
          </div>
          <h2 className="mt-12 text-2xl">How students are prepared</h2>
          <dl className="mt-4 divide-y divide-navy-100 border-y border-navy-100">
            {training.map(([title, text]) => (
              <div key={title} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
                <dt className="font-semibold text-navy-900">{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <aside className="space-y-8 self-start border-t-4 border-brand-600 bg-navy-50 p-6">
          <div>
            <h2 className="text-xl">Departments</h2>
            <ul className="mt-3 space-y-2">{DEPARTMENTS.map((name) => <li key={name}>{name}</li>)}</ul>
          </div>
          <div>
            <h2 className="text-xl">Visit or call</h2>
            <p className="mt-3">{COLLEGE.address}</p>
            <p className="mt-2"><a className="link" href={COLLEGE.phoneLink}>{COLLEGE.phone}</a></p>
          </div>
        </aside>
      </div>
    </div>
  );
}
