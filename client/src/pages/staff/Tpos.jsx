import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { SampleTag, StatusBadge } from '../../components/Badges';
import Button from '../../components/Button';
import DataTable from '../../components/DataTable';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import Field, { FormMessage } from '../../components/Field';
import Modal, { ConfirmDialog } from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import { useToast } from '../../context/ToastContext';
import useFetch from '../../hooks/useFetch';
import useForm from '../../hooks/useForm';
import { tpoApi } from '../../services/api';
import { formatDate } from '../../utils/format';

function TpoForm({ tpo, onClose, onSaved }) {
  const form = useForm(
    { name: tpo?.name || '', email: tpo?.email || '', password: '', isActive: tpo?.isActive ?? true },
    async (values) => {
      await (tpo ? tpoApi.update(tpo._id, values) : tpoApi.create(values));
      onSaved(tpo ? 'TPO account updated.' : 'TPO account created.');
    }
  );

  return (
    <Modal title={tpo ? 'Edit TPO account' : 'Add TPO account'} onClose={onClose}>
      <form onSubmit={form.submit} className="space-y-5">
        <FormMessage>{form.message}</FormMessage>
        <Field label="Full name" required maxLength="100" {...form.field('name')} />
        <Field label="Email" type="email" required {...form.field('email')} />
        <Field
          label={tpo ? 'New password' : 'Password'}
          type="password"
          autoComplete="new-password"
          required={!tpo}
          minLength="8"
          hint={tpo ? 'Leave empty to keep the current one' : 'At least 8 characters with a letter and a number'}
          {...form.field('password')}
        />
        {tpo && (
          <label className="flex items-center gap-3 font-semibold text-slate-800">
            <input type="checkbox" className="size-4 accent-navy-800" checked={form.values.isActive} onChange={(event) => form.setValue('isActive', event.target.checked)} />
            This TPO can log in
          </label>
        )}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={form.saving}>{tpo ? 'Save changes' : 'Create account'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Tpos() {
  const toast = useToast();
  const tpos = useFetch(() => tpoApi.list(), []);
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const done = (message) => {
    close();
    toast(message);
    tpos.reload();
  };

  const columns = [
    {
      header: 'Name',
      cell: (tpo) => (
        <>
          <span className="font-semibold text-navy-900">{tpo.name}</span>
          <SampleTag show={tpo.isDemo} />
        </>
      ),
    },
    { header: 'Email', cell: (tpo) => <span className="break-all">{tpo.email}</span> },
    { header: 'Added on', cell: (tpo) => formatDate(tpo.createdAt) },
    { header: 'Status', cell: (tpo) => <StatusBadge status={tpo.isActive ? 'Active' : 'Inactive'} /> },
    {
      header: 'Actions',
      align: 'right',
      cell: (tpo) => (
        <span className="inline-flex gap-1">
          <Button size="sm" variant="ghost" icon={Pencil} aria-label={`Edit ${tpo.name}`} onClick={() => setDialog({ type: 'form', tpo })} />
          <Button size="sm" variant="ghost" icon={Trash2} aria-label={`Delete ${tpo.name}`} onClick={() => setDialog({ type: 'delete', tpo })} />
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="TPO accounts" description="Training & Placement Officers who can run drives.">
        <Button icon={Plus} onClick={() => setDialog({ type: 'form' })}>Add TPO</Button>
      </PageHeader>
      <div className="panel">
        <AsyncContent state={tpos}>
          {({ items }) => (
            <DataTable caption="TPO accounts" columns={columns} rows={items} empty={<EmptyState title="No TPO accounts yet">Add one so that a placement officer can log in.</EmptyState>} />
          )}
        </AsyncContent>
      </div>
      {dialog?.type === 'form' && <TpoForm tpo={dialog.tpo} onClose={close} onSaved={done} />}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Delete TPO account?"
          confirmLabel="Delete account"
          onClose={close}
          onConfirm={async () => {
            await tpoApi.remove(dialog.tpo._id);
            done('TPO account deleted.');
          }}
        >
          <p><strong>{dialog.tpo.name}</strong> will no longer be able to log in. Their drives and announcements stay.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
