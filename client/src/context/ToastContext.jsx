import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

// const toast = useToast();  toast('Saved.')  or  toast('Could not save.', 'error')
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const close = useCallback((id) => setToasts((old) => old.filter((toast) => toast.id !== id)), []);

  const show = useCallback(
    (message, type = 'success') => {
      const id = crypto.randomUUID?.() || String(Math.random());
      setToasts((old) => [...old.slice(-2), { id, message, type }]);
      setTimeout(() => close(id), type === 'error' ? 8000 : 4500);
    },
    [close]
  );

  return (
    <ToastContext value={show}>
      {children}
      <div aria-live="polite" className="fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-96">
        {toasts.map(({ id, message, type }) => {
          const Icon = type === 'error' ? CircleAlert : CircleCheck;
          return (
            <div
              key={id}
              role={type === 'error' ? 'alert' : 'status'}
              className={`flex items-start gap-3 rounded-lg px-4 py-3 text-white shadow-lg ${type === 'error' ? 'bg-brand-700' : 'bg-navy-900'}`}
            >
              <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <p className="grow">{message}</p>
              <button type="button" onClick={() => close(id)} aria-label="Dismiss message">
                <X className="size-5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext>
  );
}
