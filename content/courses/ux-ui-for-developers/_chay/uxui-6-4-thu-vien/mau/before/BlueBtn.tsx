type BlueBtnProps = { isBlue?: boolean; isRed?: boolean; isSmall?: boolean; disabled?: boolean };
export function BlueBtn({ isBlue, isRed, isSmall, disabled }: BlueBtnProps) {
  return <button data-bg="#60a5fa" data-fg="#ffffff" data-alt="#3b82f6" disabled={disabled} />;
}
