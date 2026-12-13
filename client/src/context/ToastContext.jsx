import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Icon from '../components/ui/Icon';

const ToastContext = createContext(null);
let counter = 0;

const TONES = {
  success: { border: 'border-leaf-200', icon: 'checkCircle', color: 'text-leaf-600', bg: 'bg-leaf-50' },
  error: { border: 'border-red-200', icon: 'xCircle', color: 'text-red-600', bg: 'bg-red-50' },
  info: { border: 'border-navy-200', icon: 'info', color: 'text-navy-600', bg: 'bg-navy-50' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (type, message) => {
      counter += 1;
      const id = counter;
      setToasts((current) => [...current.slice(-2), { id, type, message }]);
      window.setTimeout(() => remove(id), 4500);
    },
    [remove]
  );

  const value = useMemo(
    () => ({
      success: (message) => push('success', message),
      error: (message) => push('error', message),
      info: (message) => push('info', message),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6">
        {toasts.map((toast) => {
          const tone = TONES[toast.type] || TONES.info;
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border bg-white p-3.5 shadow-lift animate-pop ${tone.border}`}
            >
              <span className={`mt-0.5 rounded-full p-1.5 ${tone.bg} ${tone.color}`}>
                <Icon name={tone.icon} size={16} />
              </span>
              <p className="flex-1 text-sm font-medium text-navy-800">{toast.message}</p>
              <button
                type="button"
                onClick={() => remove(toast.id)}
                className="rounded-full p-1 text-navy-300 transition hover:bg-navy-100 hover:text-navy-600"
                aria-label="Dismiss notification"
              >
                <Icon name="close" size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
