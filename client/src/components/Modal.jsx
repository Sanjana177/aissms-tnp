import { X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import Button from './Button';
import { FormMessage } from './Field';

// Uses the browser's own <dialog>, which handles focus and the Escape key
export default function Modal({ title, onClose, wide = false, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={`m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] rounded-lg bg-white p-0 text-slate-700 shadow-xl ${wide ? 'max-w-3xl' : 'max-w-lg'}`}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-navy-100 bg-white px-5 py-4">
        <h2 id={titleId} className="text-xl">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded p-1 hover:bg-navy-50">
          <X className="size-5" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}

// Asks before something is deleted. onConfirm may throw, and the message is shown here.
export function ConfirmDialog({ title, children, confirmLabel, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <div className="space-y-5">
        <div>{children}</div>
        <FormMessage>{error}</FormMessage>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="accent" loading={busy} onClick={confirm}>{confirmLabel}</Button>
        </div>
      </div>
    </Modal>
  );
}
