import { type InputHTMLAttributes, forwardRef } from 'react';

interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

export const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  ({ className = '', label, checked, ...props }, ref) => {
    return (
      <label className="inline-flex items-center gap-3 cursor-pointer">
        <div className="relative">
          <input
            ref={ref}
            type="checkbox"
            checked={checked}
            className="sr-only peer"
            {...props}
          />
          <div className="w-11 h-6 bg-[var(--color-border)] peer-focus:ring-2 peer-focus:ring-[var(--color-primary)] peer-checked:bg-[var(--color-primary)] transition-colors"></div>
          <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white transition-transform peer-checked:translate-x-5"></div>
        </div>
        {label && <span className="text-[var(--color-ink)]">{label}</span>}
      </label>
    );
  }
);

Toggle.displayName = 'Toggle';
