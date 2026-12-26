import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { SampleTag } from '../../components/Badges';
import Button from '../../components/Button';
import DataTable from '../../components/DataTable';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import Field, { FormMessage } from '../../components/Field';
import Modal, { ConfirmDialog } from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useDebounce from '../../hooks/useDebounce';
import useFetch from '../../hooks/useFetch';
import useForm from '../../hooks/useForm';
import { companyApi } from '../../services/api';

function CompanyForm({ company, onClose, onSaved }) {
  const names = ['name', 'industry', 'location', 'website', 'description', 'hrName', 'hrEmail', 'hrPhone'];
  const form = useForm(Object.fromEntries(names.map((name) => [name, company?.[name] || ''])), async (values) => {
    await (company ? companyApi.update(company._id, values) : companyApi.create(values));
    onSaved(company ? 'Company updated.' : 'Company added.');
  });

  return (
    <Modal wide title={company ? 'Edit company' : 'Add company'} onClose={onClose}>
      <form onSubmit={form.submit} className="space-y-6">
        <FormMessage>{form.message}</FormMessage>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Company name" required maxLength="100" {...form.field('name')} />
          <Field label="Industry" required maxLength="100" {...form.field('industry')} />
          <Field label="Location" required maxLength="100" {...form.field('location')} />
          <Field label="Website" type="url" placeholder="https://" {...form.field('website')} />
        </div>
        <Field label="About the company" as="textarea" rows={3} maxLength="1000" hint="Shown on the public Recruiters page" {...form.field('description')} />
        <fieldset className="rounded-md bg-navy-50 p-4">
          <legend className="float-left mb-3 w-full font-heading text-lg font-semibold text-navy-900">
            HR contact
            <span className="block font-sans text-sm font-normal text-slate-600">Only Admin and TPO can see this.</span>
          </legend>
          <div className="clear-both grid gap-5 sm:grid-cols-3">
            <Field label="Name" maxLength="100" {...form.field('hrName')} />
            <Field label="Email" type="email" {...form.field('hrEmail')} />
            <Field label="Phone" type="tel" maxLength="20" {...form.field('hrPhone')} />
          </div>
        </fieldset>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={form.saving}>{company ? 'Save changes' : 'Add company'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Companies() {
  const isAdmin = useAuth().user.role === 'admin';
  const toast = useToast();
  const [search, setSearch] = useState('');
  const query = useDebounce(search);
  const companies = useFetch(() => companyApi.list({ search: query }), [query]);
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const done = (message) => {
    close();
    toast(message);
    companies.reload();
  };

  const columns = [
    {
      header: 'Company',
      cell: (company) => (
        <>
          <span className="font-semibold text-navy-900">{company.name}</span>
          <SampleTag show={company.isDemo} />
          {company.website && (
            <a href={company.website} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-1 text-sm text-slate-600 hover:underline">
              Website <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          )}
        </>
      ),
    },
    { header: 'Industry', cell: (company) => company.industry },
    { header: 'Location', cell: (company) => company.location },
    {
      header: 'HR contact',
      cell: (company) =>
        company.hrName || company.hrEmail || company.hrPhone ? (
          <span className="text-sm">
            <span className="block">{company.hrName}</span>
            <span className="block break-all">{company.hrEmail}</span>
            <span className="block">{company.hrPhone}</span>
          </span>
        ) : (
          <span className="text-slate-600">Not added</span>
        ),
    },
    { header: 'Drives', align: 'right', cell: (company) => company.driveCount },
    {
      header: 'Actions',
      align: 'right',
      cell: (company) => (
        <span className="inline-flex gap-1">
          <Button size="sm" variant="ghost" icon={Pencil} aria-label={`Edit ${company.name}`} onClick={() => setDialog({ type: 'form', company })} />
          {isAdmin && <Button size="sm" variant="ghost" icon={Trash2} aria-label={`Delete ${company.name}`} onClick={() => setDialog({ type: 'delete', company })} />}
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Companies" description="Recruiters that hold placement drives at the college.">
        <Button icon={Plus} onClick={() => setDialog({ type: 'form' })}>Add company</Button>
      </PageHeader>
      <div className="panel">
        <div className="border-b border-navy-100 p-4">
          <SearchInput label="Search name, industry or location" value={search} onChange={setSearch} />
        </div>
        <AsyncContent state={companies}>
          {({ items }) => (
            <DataTable caption="Companies" columns={columns} rows={items} empty={<EmptyState title="No companies found">Add a company, or try another search.</EmptyState>} />
          )}
        </AsyncContent>
      </div>
      {dialog?.type === 'form' && <CompanyForm company={dialog.company} onClose={close} onSaved={done} />}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Delete company?"
          confirmLabel="Delete company"
          onClose={close}
          onConfirm={async () => {
            await companyApi.remove(dialog.company._id);
            done('Company deleted.');
          }}
        >
          <p><strong>{dialog.company.name}</strong> will be removed from the portal. A company with drives cannot be deleted.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
