// chay/1-kiem-token-en.mjs — Pre-ship contrast and target-size gate (WCAG 2.2 AA)
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = relLum(a);
  const l2 = relLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const checks = [
  { group: 'BEFORE (hardcoded classes, dark surface #1c2225)', name: 'text-gray-500 on #1c2225', fg: '#6b7280', bg: '#1c2225', min: 4.5 },
  { group: 'BEFORE (hardcoded classes, dark surface #1c2225)', name: 'input border #374151', fg: '#374151', bg: '#1c2225', min: 3.0 },
  { group: 'BEFORE (hardcoded classes, dark surface #1c2225)', name: 'btn text #ffffff on #16a34a', fg: '#ffffff', bg: '#16a34a', min: 4.5 },
  { group: 'AFTER (semantic tokens, light #ffffff / dark #1c2225)', name: '--ink-muted light on #ffffff', fg: '#525b56', bg: '#ffffff', min: 4.5 },
  { group: 'AFTER (semantic tokens, light #ffffff / dark #1c2225)', name: '--ink-muted dark  on #1c2225', fg: '#a8b3ad', bg: '#1c2225', min: 4.5 },
  { group: 'AFTER (semantic tokens, light #ffffff / dark #1c2225)', name: '--border (input) light', fg: '#7a8580', bg: '#ffffff', min: 3.0 },
  { group: 'AFTER (semantic tokens, light #ffffff / dark #1c2225)', name: '--border (input) dark', fg: '#6b797e', bg: '#1c2225', min: 3.0 },
  { group: 'AFTER (semantic tokens, light #ffffff / dark #1c2225)', name: '--accent-fg #ffffff on #0f6e56', fg: '#ffffff', bg: '#0f6e56', min: 4.5 },
  { group: 'AFTER (semantic tokens, light #ffffff / dark #1c2225)', name: '--accent-fg #14181a on #6fd0ae', fg: '#14181a', bg: '#6fd0ae', min: 4.5 },
];

console.log('Pre-ship token gate (WCAG 2.2 AA: >= 4.5:1 text, >= 3.0:1 input/state border)');
let lastGroup = '';
for (const c of checks) {
  if (c.group !== lastGroup) {
    console.log(c.group + ':');
    lastGroup = c.group;
  }
  const r = contrast(c.fg, c.bg);
  const ok = r >= c.min ? 'PASS' : `FAIL (< ${c.min.toFixed(1)}:1)`;
  console.log(`  ${c.name.padEnd(30)} ${r.toFixed(2).padStart(5)}:1  ${ok}`);
}
