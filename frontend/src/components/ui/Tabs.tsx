'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface TabItem<T extends string = string> {
  id: T;
  label: React.ReactNode;
  count?: number;
  disabled?: boolean;
}

export type TabsSize = 'sm' | 'md';

export interface TabsProps<T extends string = string> {
  items: readonly TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  size?: TabsSize;
  className?: string;
  ariaLabel?: string;
}

const ITEM_SIZE_CLASSES: Record<TabsSize, string> = {
  sm: 'h-7 px-2.5 text-ct-xs',
  md: 'h-8 px-3 text-ct-sm',
};

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  size = 'md',
  className,
  ariaLabel,
}: TabsProps<T>) {
  const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const enabledIndices = items
      .map((item, idx) => (item.disabled ? -1 : idx))
      .filter((idx) => idx !== -1);

    if (enabledIndices.length === 0) return;

    const pos = enabledIndices.indexOf(currentIndex);
    let nextIndex: number | undefined;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = enabledIndices[(pos + 1) % enabledIndices.length];
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
        break;
      case 'Home':
        nextIndex = enabledIndices[0];
        break;
      case 'End':
        nextIndex = enabledIndices[enabledIndices.length - 1];
        break;
      default:
        return;
    }

    if (nextIndex !== undefined) {
      event.preventDefault();
      const target = items[nextIndex];
      if (target) {
        onChange(target.id);
        buttonRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('bg-ct-surface-2 rounded-ct-md p-1 inline-flex items-center gap-0.5', className)}
    >
      {items.map((item, index) => {
        const isSelected = item.id === value;
        return (
          <button
            key={item.id}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            disabled={item.disabled}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => {
              if (!item.disabled) onChange(item.id);
            }}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-ct-sm font-medium whitespace-nowrap select-none',
              'transition-[color,background-color,border-color,opacity,transform] duration-[120ms] ease-ct ct-anim',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus',
              'disabled:pointer-events-none disabled:opacity-50',
              ITEM_SIZE_CLASSES[size],
              isSelected
                ? 'bg-ct-surface shadow-ct-1 text-ct-text'
                : 'text-ct-text-2 hover:text-ct-text',
            )}
          >
            <span>{item.label}</span>
            {item.count !== undefined ? (
              <span className="text-ct-caption ct-tabular text-ct-text-3">{item.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
