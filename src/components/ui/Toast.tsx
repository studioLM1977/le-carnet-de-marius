import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { Check, AlertCircle } from 'lucide-react';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface ToastContextValue {
  showToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (text: string, tone: 'success' | 'info' | 'error' = 'success') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 2800);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="no-print pointer-events-none fixed left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2"
        style={{ bottom: 'calc(5.2rem + var(--safe-bottom))' }}
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="animate-sheet-up flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium shadow-lg"
            style={{
              backgroundColor:
                toast.tone === 'error' ? 'var(--accent-rose)' : 'var(--ink-primary)',
              color: toast.tone === 'error' ? '#ffffff' : 'var(--bg-canvas)',
            }}
          >
            {toast.tone === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <Check className="h-4 w-4 shrink-0" />
            )}
            <span className="truncate">{toast.text}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
