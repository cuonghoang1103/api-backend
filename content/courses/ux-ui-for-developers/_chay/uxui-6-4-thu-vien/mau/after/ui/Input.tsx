type InputProps = { size?: 'sm' | 'md' | 'lg'; invalid?: boolean; disabled?: boolean };
export function Input({ size = 'md', invalid, disabled }: InputProps) {
  return <input data-size={size} aria-invalid={invalid} disabled={disabled} />;
}
