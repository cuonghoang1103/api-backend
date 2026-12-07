import * as React from 'react';
import { cn } from '@/lib/utils';

type FieldMetaProps = {
  label?: string;
  hint?: string;
  error?: string;
  wrapperClassName?: string;
};

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    FieldMetaProps {
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    FieldMetaProps {}

const FIELD_BASE_CLASSES =
  'w-full bg-ct-surface border border-ct-border rounded-ct-sm px-3 text-ct-body text-ct-text ' +
  'placeholder:text-ct-text-3 ' +
  'transition-[color,background-color,border-color,opacity,transform] duration-[120ms] ease-ct ' +
  'focus:border-ct-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus ' +
  'disabled:cursor-not-allowed disabled:opacity-50';

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    hint,
    error,
    leftIcon,
    rightSlot,
    wrapperClassName,
    className,
    'aria-describedby': ariaDescribedBy,
    ...props
  },
  ref,
) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const describedBy = [ariaDescribedBy, error ? errorId : undefined, hint ? hintId : undefined]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className={cn('flex flex-col gap-1.5', wrapperClassName)}>
      {label ? (
        <label htmlFor={inputId} className="text-ct-sm font-medium text-ct-text">
          {label}
        </label>
      ) : null}
      <div className="relative flex items-center">
        {leftIcon ? (
          <span
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ct-text-3"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            FIELD_BASE_CLASSES,
            'h-10',
            leftIcon && 'pl-10',
            rightSlot && 'pr-10',
            error && 'border-ct-danger focus:border-ct-danger',
            className,
          )}
          {...props}
        />
        {rightSlot ? (
          <div className="absolute inset-y-0 right-2 flex items-center">{rightSlot}</div>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-ct-sm text-ct-danger">
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-ct-sm text-ct-text-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    id,
    label,
    hint,
    error,
    wrapperClassName,
    className,
    'aria-describedby': ariaDescribedBy,
    ...props
  },
  ref,
) {
  const generatedId = React.useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;
  const hintId = `${textareaId}-hint`;

  const describedBy = [ariaDescribedBy, error ? errorId : undefined, hint ? hintId : undefined]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className={cn('flex flex-col gap-1.5', wrapperClassName)}>
      {label ? (
        <label htmlFor={textareaId} className="text-ct-sm font-medium text-ct-text">
          {label}
        </label>
      ) : null}
      <textarea
        ref={ref}
        id={textareaId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={cn(
          FIELD_BASE_CLASSES,
          'min-h-24 py-2.5 resize-y',
          error && 'border-ct-danger focus:border-ct-danger',
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-ct-sm text-ct-danger">
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-ct-sm text-ct-text-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
