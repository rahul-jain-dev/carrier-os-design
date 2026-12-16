import { type InputHTMLAttributes, forwardRef } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className = '', label, ...props }, ref) => {
    return (
      <label className="inline-flex items-center gap-2 cursor-pointer">
        <input
          ref={ref}
          type="checkbox"
          className={`w-4 h-4 border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)] disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
          {...props}
        />
        {label && <span className="text-[var(--color-ink)]">{label}</span>}
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';
