type StatusTagProps = { green?: boolean; red?: boolean; big?: boolean };
export function StatusTag({ green, red, big }: StatusTagProps) {
  return <span data-bg="#dcfce7" data-fg="#4ade80" />;
}
