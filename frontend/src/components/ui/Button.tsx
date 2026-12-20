import * as React from 'react';
import Link, { type LinkProps } from 'next/link';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'link' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonBaseProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  className?: string;
  children?: React.ReactNode;
};

type ButtonAsButtonProps = ButtonBaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps> & {
    href?: undefined;
  };

type ButtonAsLinkProps = ButtonBaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonBaseProps | 'href'> &
  Pick<LinkProps, 'prefetch' | 'replace' | 'scroll'> & {
    href: string;
    disabled?: boolean;
  };

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-ct-sm',
  md: 'h-10 px-4 text-ct-sm',
  lg: 'h-12 px-5 text-ct-body',
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-ct-accent text-ct-on-accent hover:bg-ct-accent-hover',
  secondary: 'bg-ct-surface border border-ct-border-strong text-ct-text hover:bg-ct-surface-2',
  ghost: 'text-ct-text hover:bg-ct-surface-2',
  link: 'text-ct-accent-text underline-offset-4 hover:underline px-0 h-auto',
  danger: 'bg-ct-danger text-ct-on-accent hover:opacity-90',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 font-semibold rounded-ct-md whitespace-nowrap select-none ' +
  'transition-[color,background-color,border-color,opacity,transform,scale] duration-[120ms] ease-ct ct-anim ct-press ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus ' +
  'disabled:pointer-events-none disabled:opacity-50';

export const Button = React.forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  function Button(props, ref) {
    const {
      variant = 'primary',
      size = 'md',
      leftIcon,
      rightIcon,
      loading = false,
      fullWidth = false,
      className,
      children,
      disabled,
      ...rest
    } = props;

    const isDisabled = Boolean(disabled || loading);

    const classes = cn(
      BASE_CLASSES,
      SIZE_CLASSES[size],
      VARIANT_CLASSES[variant],
      fullWidth && 'w-full',
      isDisabled && 'pointer-events-none opacity-50',
      className,
    );

    const content = (
      <>
        {loading ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : leftIcon ? (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {leftIcon}
          </span>
        ) : null}
        {children}
        {rightIcon ? (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {rightIcon}
          </span>
        ) : null}
      </>
    );

    if ('href' in rest && typeof rest.href === 'string') {
      const { href, prefetch, replace, scroll, tabIndex, onClick, ...anchorRest } = rest as Omit<
        ButtonAsLinkProps,
        keyof ButtonBaseProps | 'disabled'
      >;
      return (
        <Link
          ref={ref as React.ForwardedRef<HTMLAnchorElement>}
          href={href}
          prefetch={prefetch}
          replace={replace}
          scroll={scroll}
          className={classes}
          aria-busy={loading || undefined}
          aria-disabled={isDisabled || undefined}
          tabIndex={isDisabled ? -1 : tabIndex}
          onClick={isDisabled ? (e) => e.preventDefault() : onClick}
          {...anchorRest}
        >
          {content}
        </Link>
      );
    }

    const { type = 'button', ...buttonRest } = rest as Omit<
      ButtonAsButtonProps,
      keyof ButtonBaseProps | 'disabled'
    >;

    return (
      <button
        ref={ref as React.ForwardedRef<HTMLButtonElement>}
        type={type}
        className={classes}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        {...buttonRest}
      >
        {content}
      </button>
    );
  },
);
