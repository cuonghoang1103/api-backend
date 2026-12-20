import * as React from 'react';
import { cn } from '@/lib/utils';

export type CardPadding = 'none' | 'sm' | 'md';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
  interactive?: boolean;
}

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { padding = 'md', interactive = false, className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'ct-the bg-ct-surface border border-ct-border rounded-ct-lg shadow-ct-1',
        PADDING_CLASSES[padding],
        interactive &&
          'transition-[color,background-color,border-color,opacity,transform] duration-[120ms] ease-ct ct-anim hover:border-ct-border-strong hover:shadow-ct-2 hover:-translate-y-0.5',
        className,
      )}
      {...props}
    />
  );
});

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function CardHeader({ className, ...props }, ref) {
    return <div ref={ref} className={cn('flex flex-col gap-1.5', className)} {...props} />;
  },
);

export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(function CardTitle({ className, ...props }, ref) {
  return (
    <h3
      ref={ref}
      className={cn('font-ct-heading text-ct-h4 text-ct-text', className)}
      {...props}
    />
  );
});

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(function CardDescription({ className, ...props }, ref) {
  return <p ref={ref} className={cn('text-ct-sm text-ct-text-2', className)} {...props} />;
});

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function CardFooter({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn('flex items-center gap-3 pt-4', className)}
        {...props}
      />
    );
  },
);
