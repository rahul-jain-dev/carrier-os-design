import { type HTMLAttributes } from 'react';

export function Card({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`bg-[var(--color-surface)] border border-[var(--color-border)] p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
