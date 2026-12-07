import * as React from 'react';
import { cn } from '@/lib/utils';

export type SectionHeadingTag = 'h1' | 'h2' | 'h3';

export interface SectionHeaderProps {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  as?: SectionHeadingTag;
  className?: string;
}

const HEADING_CLASSES: Record<SectionHeadingTag, string> = {
  h1: 'text-ct-h1',
  h2: 'text-ct-h2',
  h3: 'text-ct-h3',
};

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  as: Heading = 'h2',
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className="min-w-0 space-y-1.5">
        {eyebrow ? (
          <p className="text-ct-caption uppercase text-ct-text-3">{eyebrow}</p>
        ) : null}
        <Heading className={cn('font-ct-heading text-ct-text', HEADING_CLASSES[Heading])}>
          {title}
        </Heading>
        {description ? (
          <p className="text-ct-body text-ct-text-2 max-w-[68ch]">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0 sm:ml-4">{action}</div> : null}
    </div>
  );
}
