import * as React from 'react';
import { cn } from '@/lib/utils';

export type ContainerSize = 'default' | 'narrow';
export type ContainerElement = 'div' | 'section' | 'main' | 'article' | 'header' | 'footer';

export interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  size?: ContainerSize;
  as?: ContainerElement;
}

export function Container({
  size = 'default',
  as: Component = 'div',
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        'ct-container',
        size === 'narrow' && 'ct-container-narrow',
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
