import * as React from 'react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-4 py-12 text-center',
        className,
      )}
    >
      {icon ? (
        <div
          className="mb-4 flex h-10 w-10 items-center justify-center text-ct-text-3 [&>svg]:h-10 [&>svg]:w-10"
          aria-hidden="true"
        >
          {icon}
        </div>
      ) : null}
      <h3 className="font-ct-heading text-ct-h4 text-ct-text">{title}</h3>
      {description ? (
        <p className="mt-1.5 max-w-md text-ct-sm text-ct-text-2">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
