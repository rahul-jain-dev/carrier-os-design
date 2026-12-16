import { type TextareaHTMLAttributes, forwardRef } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = '', error, ...props }, ref) => {
    return (
      <div className="w-full">
        <textarea
          ref={ref}
          className={`w-full px-3 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] disabled:opacity-50 disabled:cursor-not-allowed resize-vertical ${
            error ? 'border-[var(--color-status-rejected)]' : ''
          } ${className}`}
          {...props}
        />
        {error && <p className="mt-1 text-sm text-[var(--color-status-rejected)]">{error}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
