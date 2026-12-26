// WCAG 2.2 contrast audit and 4px spacing grid check (English output)
function toLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * toLinear((n >> 16) & 255) + 0.7152 * toLinear((n >> 8) & 255) + 0.0722 * toLinear(n & 255);
}
function contrast(fg, bg) {
  const a = lum(fg), b = lum(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const pairs = [
  ['Hardcoded ink on dark', '#1d2320', '#1c2225'],
  ['Hardcoded muted on dark', '#59625d', '#1c2225'],
  ['Token --ink (light)', '#1d2320', '#ffffff'],
  ['Token --ink (dark)', '#e9ecea', '#1c2225'],
  ['Token --accent btn (light)', '#ffffff', '#0f6e56'],
  ['Token --accent btn (dark)', '#14181a', '#6fd0ae'],
];
for (const [label, fg, bg] of pairs) {
  const r = contrast(fg, bg);
  console.log(`${label.padEnd(28)} ${r.toFixed(2).padStart(5)}:1  ${r >= 4.5 ? 'passes AA' : 'fails AA'}`);
}
for (const [name, px, tw] of [['padding', 24, 'p-6'], ['gap', 13, 'gap-3'], ['buttonH', 44, 'min-h-11']]) {
  const snap = Math.round(px / 4) * 4;
  console.log(`${name.padEnd(9)} ${px}px  ${px % 4 === 0 ? 'on 4px grid' : `snap to ${snap}px`} (${tw})`);
}
