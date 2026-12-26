type BadgeProps = { tone?: 'neutral' | 'success' | 'warning' | 'danger'; size?: 'sm' | 'md' };
export function Badge({ tone = 'neutral', size = 'sm' }: BadgeProps) {
  return <span data-tone={tone} data-size={size} />;
}
