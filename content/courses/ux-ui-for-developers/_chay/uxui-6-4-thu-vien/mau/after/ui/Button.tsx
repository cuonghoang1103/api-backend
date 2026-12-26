type ButtonProps = { variant?: 'primary' | 'secondary' | 'destructive' | 'ghost'; size?: 'sm' | 'md' | 'lg'; loading?: boolean; disabled?: boolean };
export function Button({ variant = 'primary', size = 'md', loading, disabled }: ButtonProps) {
  return <button data-variant={variant} data-size={size} disabled={disabled || loading} />;
}
