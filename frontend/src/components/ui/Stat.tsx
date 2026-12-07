import * as React from 'react';
import { cn } from '@/lib/utils';

export interface StatProps {
  value: number | string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  locale?: string;
  className?: string;
}

export function Stat({ value, label, hint, locale, className }: StatProps) {
  const formattedValue =
    typeof value === 'number'
      ? new Intl.NumberFormat(locale ?? 'vi-VN').format(value)
      : value;

  return (
    <div className={cn('flex flex-col gap-0.5', className)}>
      <span className="font-ct-heading text-ct-h3 ct-tabular text-ct-text">
        {formattedValue}
      </span>
      <span className="text-ct-xs text-ct-text-3">{label}</span>
      {hint ? <span className="text-ct-caption text-ct-text-3">{hint}</span> : null}
    </div>
  );
}
