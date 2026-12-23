import { ArrowLeft, CircleCheck, CircleX, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { StatusBadge } from '../../components/Badges';
import Button from '../../components/Button';
import { AsyncContent } from '../../components/Feedback';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useFetch from '../../hooks/useFetch';
import { applicationApi, driveApi } from '../../services/api';
import { formatDateTime, formatPackage } from '../../utils/format';

function ApplyPanel({ drive, onApplied }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const apply = async () => {
    setBusy(true);
    try {
      await applicationApi.apply(drive._id);
      toast('Application sent. You can follow it under My applications.');
    } catch (error) {
      toast(error.message, 'error');
    }
    await onApplied();
    setBusy(false);
  };

  if (drive.application) {
    return (
      <>
        <h2 className="text-xl">You have applied</h2>
        <p className="mt-2">Current status: <StatusBadge status={drive.application.status} /></p>
        <Button to="/student/status" variant="secondary" className="mt-4">Track progress</Button>
      </>
    );
  }
  if (!drive.acceptingApplications) {
    return <><h2 className="text-xl">Applications are closed</h2><p className="mt-2">This drive no longer accepts applications.</p></>;
  }
  if (!drive.eligible) {
    return (
      <>
        <h2 className="flex items-center gap-2 text-xl"><CircleX className="size-5 text-brand-600" aria-hidden="true" />You are not eligible</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">{drive.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
        <p className="mt-4 text-sm">Details out of date? <Link to="/student/profile" className="link">Update your profile</Link></p>
      </>
    );
  }
  return (
    <>
      <h2 className="flex items-center gap-2 text-xl"><CircleCheck className="size-5 text-emerald-700" aria-hidden="true" />You are eligible</h2>
      <p className="mt-2">Your profile is shared with the TnP cell when you apply.</p>
      <Button className="mt-4 w-full" loading={busy} onClick={apply}>Apply now</Button>
    </>
  );
}

export default function DriveDetail() {
  const { id } = useParams();
  const { profile } = useAuth().user;
  const state = useFetch(() => driveApi.get(id), [id]);

  return (
    <>
      <Link to="/student/drives" className="link mb-4 inline-flex items-center gap-2"><ArrowLeft className="size-4" aria-hidden="true" />Available drives</Link>
      <AsyncContent state={state}>
        {({ drive }) => {
          const { minCgpa, maxBacklogs, departments, graduationYears } = drive.eligibility;
          const criteria = [
            ['CGPA', `${minCgpa} or above`, profile.cgpa ?? 'Not added'],
            ['Active backlogs', maxBacklogs === 0 ? 'None' : `Up to ${maxBacklogs}`, profile.activeBacklogs],
            ['Graduation year', graduationYears.join(', '), profile.graduationYear],
            ['Department', departments.join(', '), profile.department],
          ];
          return (
            <>
              <PageHeader title={drive.title} description={`${drive.company?.name}, ${drive.location}`} />
              <div className="grid items-start gap-6 lg:grid-cols-[1.8fr_1fr]">
                <div className="panel space-y-8 p-5 sm:p-6">
                  <section>
                    <h2 className="text-xl">Job description</h2>
                    <p className="mt-2 max-w-prose whitespace-pre-line">{drive.description}</p>
                  </section>
                  <section>
                    <h2 className="text-xl">Eligibility</h2>
                    <table className="mt-2 w-full">
                      <thead>
                        <tr className="border-b border-navy-200 text-left text-sm text-slate-600">
                          <th scope="col" className="py-2 pr-3 font-semibold">Criterion</th>
                          <th scope="col" className="py-2 pr-3 font-semibold">Required</th>
                          <th scope="col" className="py-2 font-semibold">Yours</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-navy-100 align-top">
                        {criteria.map(([label, required, yours]) => (
                          <tr key={label}>
                            <th scope="row" className="py-3 pr-3 text-left font-semibold text-navy-900">{label}</th>
                            <td className="py-3 pr-3">{required}</td>
                            <td className="py-3">{yours}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                  {drive.company?.description && (
                    <section>
                      <h2 className="text-xl">About {drive.company.name}</h2>
                      <p className="mt-2 max-w-prose">{drive.company.description}</p>
                      {drive.company.website && (
                        <a href={drive.company.website} target="_blank" rel="noreferrer" className="link mt-2 inline-flex items-center gap-1.5">
                          Company website <ExternalLink className="size-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </section>
                  )}
                </div>
                <aside className="space-y-6 max-lg:order-first">
                  <div className="panel border-t-4 border-t-brand-600 p-5"><ApplyPanel drive={drive} onApplied={state.reload} /></div>
                  <dl className="panel space-y-3 p-5">
                    {[
                      ['Package', formatPackage(drive.packageLpa)],
                      ['Job type', drive.jobType],
                      ['Apply by', formatDateTime(drive.deadline)],
                      ['Drive date', formatDateTime(drive.driveDate)],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-sm text-slate-600">{label}</dt>
                        <dd className="font-semibold text-navy-900">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </aside>
              </div>
            </>
          );
        }}
      </AsyncContent>
    </>
  );
}
