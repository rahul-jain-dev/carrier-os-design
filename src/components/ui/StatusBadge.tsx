import { type HTMLAttributes } from 'react';

type Status = 'saved' | 'applied' | 'assessment' | 'interview' | 'offer' | 'rejected' | 'withdrawn';

interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  status: Status;
}

export function StatusBadge({ status, className = '', ...props }: StatusBadgeProps) {
  const statusConfig = {
    saved: { bg: 'var(--color-status-saved)', label: 'Saved' },
    applied: { bg: 'var(--color-status-applied)', label: 'Applied' },
    assessment: { bg: 'var(--color-status-assessment)', label: 'Assessment' },
    interview: { bg: 'var(--color-status-interview)', label: 'Interview' },
    offer: { bg: 'var(--color-status-offer)', label: 'Offer' },
    rejected: { bg: 'var(--color-status-rejected)', label: 'Rejected' },
    withdrawn: { bg: 'var(--color-status-withdrawn)', label: 'Withdrawn' },
  };

  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-mono font-medium text-white ${className}`}
      style={{ backgroundColor: config.bg }}
      {...props}
    >
      {config.label}
    </span>
  );
}
