import { useState } from 'react';
import Button from '../../components/Button';
import { ConfirmDialog } from '../../components/Modal';
import { useToast } from '../../context/ToastContext';
import useFetch from '../../hooks/useFetch';
import { sampleDataApi } from '../../services/api';
import { plural } from '../../utils/format';

// Lets the Admin fill the portal for a presentation and empty it again
export default function SampleDataPanel({ onChanged }) {
  const toast = useToast();
  const status = useFetch(() => sampleDataApi.status(), []);
  const [dialog, setDialog] = useState(null); // 'load' | 'remove'

  if (!status.data) return null;
  const { loaded, canLoad, count } = status.data;
  if (!loaded && !canLoad) return null; // a portal in real use does not need this

  const finish = (message) => {
    setDialog(null);
    toast(message);
    status.reload();
    onChanged();
  };

  return (
    <section className="panel mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="max-w-2xl">
        <h2 className="text-xl">Sample data</h2>
        <p className="mt-1">
          {loaded
            ? `This portal shows ${plural(count.students, 'invented student')} and ${plural(count.drives, 'invented drive')}. Remove them before real use.`
            : 'Fill the portal with invented students, companies and drives for a presentation. You can remove them again with one click.'}
        </p>
      </div>
      {loaded ? (
        <Button variant="danger" onClick={() => setDialog('remove')}>Remove sample data</Button>
      ) : (
        <Button variant="secondary" onClick={() => setDialog('load')}>Load sample data</Button>
      )}

      {dialog === 'load' && (
        <ConfirmDialog
          title="Load sample data?"
          confirmLabel="Load sample data"
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            await sampleDataApi.load();
            finish('Sample data loaded.');
          }}
        >
          <p>
            Invented records appear on the public website too, with a notice that they are samples.
            Your own accounts and records stay. This can take up to a minute.
          </p>
        </ConfirmDialog>
      )}
      {dialog === 'remove' && (
        <ConfirmDialog
          title="Remove sample data?"
          confirmLabel="Remove sample data"
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            await sampleDataApi.remove();
            finish('Sample data removed.');
          }}
        >
          <p>
            Every record marked Sample is deleted, including those you edited, and any application to a sample drive.
            Your own accounts, companies and drives stay.
          </p>
        </ConfirmDialog>
      )}
    </section>
  );
}
