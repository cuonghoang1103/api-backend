type TextBoxProps = { hasError?: boolean; isSmall?: boolean; label?: string };
export function TextBox({ hasError, isSmall, label }: TextBoxProps) {
  return <input data-bg="#ffffff" data-fg="#71717a" data-border="#d4d4d8" aria-label={label} />;
}
