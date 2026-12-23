import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import AnnouncementList from '../../components/AnnouncementList';
import Button from '../../components/Button';
import { AsyncContent, EmptyState } from '../../components/Feedback';
import Field, { FormMessage } from '../../components/Field';
import Modal, { ConfirmDialog } from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useFetch from '../../hooks/useFetch';
import useForm from '../../hooks/useForm';
import { announcementApi } from '../../services/api';
import { AUDIENCE_LABELS, AUDIENCES } from '../../utils/constants';

function AnnouncementForm({ item, onClose, onSaved }) {
  const form = useForm(
    { title: item?.title || '', message: item?.message || '', audience: item?.audience || 'students' },
    async (values) => {
      await (item ? announcementApi.update(item._id, values) : announcementApi.create(values));
      onSaved(item ? 'Announcement updated.' : 'Announcement published.');
    }
  );
  return (
    <Modal title={item ? 'Edit announcement' : 'New announcement'} onClose={onClose}>
      <form onSubmit={form.submit} className="space-y-5">
        <FormMessage>{form.message}</FormMessage>
        <Field label="Title" required maxLength="150" {...form.field('title')} />
        <Field label="Message" as="textarea" rows={6} required maxLength="3000" {...form.field('message')} />
        <Field label="Who can see it" as="select" required options={AUDIENCES.map((value) => ({ value, label: AUDIENCE_LABELS[value] }))} {...form.field('audience')} />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={form.saving}>{item ? 'Save changes' : 'Publish'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Announcements() {
  const { user } = useAuth();
  const toast = useToast();
  const announcements = useFetch(() => announcementApi.list(), []);
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const done = (message) => {
    close();
    toast(message);
    announcements.reload();
  };

  // The server applies the same rule
  const canEdit = (item) => user.role === 'admin' || item.author?._id === user._id;

  return (
    <>
      <PageHeader title="Announcements" description="Publish notices for everyone, for students or for TPOs.">
        <Button icon={Plus} onClick={() => setDialog({ type: 'form' })}>New announcement</Button>
      </PageHeader>
      <AsyncContent state={announcements}>
        {({ items }) =>
          items.length === 0 ? (
            <div className="panel"><EmptyState title="No announcements yet">Publish the first one.</EmptyState></div>
          ) : (
            <AnnouncementList
              items={items}
              actions={(item) => (
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1">
                  <span className="rounded bg-navy-100 px-2 py-0.5 text-sm font-semibold text-navy-800">
                    {AUDIENCE_LABELS[item.audience].split(' (')[0]}
                  </span>
                  {canEdit(item) && (
                    <>
                      <Button size="sm" variant="ghost" icon={Pencil} aria-label={`Edit ${item.title}`} onClick={() => setDialog({ type: 'form', item })} />
                      <Button size="sm" variant="ghost" icon={Trash2} aria-label={`Delete ${item.title}`} onClick={() => setDialog({ type: 'delete', item })} />
                    </>
                  )}
                </div>
              )}
            />
          )
        }
      </AsyncContent>
      {dialog?.type === 'form' && <AnnouncementForm item={dialog.item} onClose={close} onSaved={done} />}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Delete announcement?"
          confirmLabel="Delete announcement"
          onClose={close}
          onConfirm={async () => {
            await announcementApi.remove(dialog.item._id);
            done('Announcement deleted.');
          }}
        >
          <p><strong>{dialog.item.title}</strong> will disappear for everyone.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
