// Checks WCAG 2.2 SC 2.5.8 (Target Size Minimum, AA) and SC 2.5.5 (Enhanced, AAA)
// for a horizontal row of adjacent icon buttons.
function auditRow(label, size, gap) {
  const centerDist = size + gap;
  const meets24Box = size >= 24;
  // For two identical adjacent undersized targets, 24px-diameter circles (r=12)
  // do not intersect when center-to-center distance >= 24px.
  const meets24Spacing = !meets24Box && centerDist >= 24;
  const passAA = meets24Box || meets24Spacing;
  const passAAA = size >= 44;

  const aaText = meets24Box
    ? 'PASS (box >= 24px)'
    : meets24Spacing
      ? 'PASS (spacing >= 24px)'
      : 'FAIL (circles overlap)';
  const aaaText = passAAA ? 'PASS' : 'FAIL';

  console.log(
    `${label.padEnd(24)} ${String(size).padStart(2)}x${String(size).padEnd(2)} gap ${String(gap).padStart(2)}px  center ${String(centerDist).padStart(2)}px  | 2.5.8 AA: ${aaText.padEnd(23)} | 2.5.5 AAA: ${aaaText}`
  );
}

auditRow('Cramped icon bar', 16, 4);
auditRow('Spaced small icons', 16, 10);
auditRow('Minimum AA button', 24, 4);
auditRow('Dense desktop button', 32, 8);
auditRow('Touch-safe button', 44, 8);
