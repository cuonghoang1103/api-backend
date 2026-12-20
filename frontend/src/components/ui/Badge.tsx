import * as React from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-ct-surface-2 text-ct-text-2',
  accent: 'bg-ct-accent-soft text-ct-accent-text',
  success: 'bg-ct-success-bg text-ct-success',
  warning: 'bg-ct-warning-bg text-ct-warning',
  danger: 'bg-ct-danger-bg text-ct-danger',
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cn(
        'ct-badge inline-flex h-5.5 items-center gap-1 rounded-full px-2 text-ct-caption whitespace-nowrap',
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    />
  );
});
