import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: ReactNode;
}

interface ToastContextValue {
  showToast: (type: ToastType, message: ReactNode) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((type: ToastType, message: ReactNode) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 5000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-md">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

interface ToastItemProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

function ToastItem({ toast, onRemove }: ToastItemProps) {
  const icons = {
    success: <CheckCircle size={20} className="text-[var(--color-status-offer)]" />,
    error: <AlertCircle size={20} className="text-[var(--color-status-rejected)]" />,
    info: <Info size={20} className="text-[var(--color-primary)]" />,
  };

  return (
    <div className="flex items-start gap-3 p-4 bg-[var(--color-surface)] border border-[var(--color-border)] shadow-lg min-w-80">
      {icons[toast.type]}
      <p className="flex-1 text-sm text-[var(--color-ink)]">{toast.message}</p>
      <button
        onClick={() => onRemove(toast.id)}
        className="text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
        aria-label="Close"
      >
        <X size={18} />
      </button>
    </div>
  );
}
