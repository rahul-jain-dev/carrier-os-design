import { AlertCircle, X } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
  className?: string;
}

export function ErrorBanner({ message, onDismiss, className = '' }: ErrorBannerProps) {
  return (
    <div
      className={`flex items-start gap-3 p-4 bg-[var(--color-status-rejected)]/10 border border-[var(--color-status-rejected)] ${className}`}
      role="alert"
    >
      <AlertCircle size={20} className="text-[var(--color-status-rejected)] flex-shrink-0 mt-0.5" />
      <p className="flex-1 text-sm text-[var(--color-ink)]">{message}</p>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] flex-shrink-0"
          aria-label="Dismiss"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}
