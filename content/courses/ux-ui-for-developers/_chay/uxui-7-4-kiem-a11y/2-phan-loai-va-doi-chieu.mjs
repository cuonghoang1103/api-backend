// chay/2-phan-loai-va-doi-chieu.mjs — Verify before/after contrast math and severity triage
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function relLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(fg, bg) {
  const l1 = relLuminance(fg);
  const l2 = relLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const checks = [
  ['Before: helper text  #8a9490 on #ffffff', '#8a9490', '#ffffff', 4.5],
  ['After:  helper text  #55605b on #ffffff', '#55605b', '#ffffff', 4.5],
  ['Before: input border #b5beb9 on #ffffff', '#b5beb9', '#ffffff', 3.0],
  ['After:  input border #6d7772 on #ffffff', '#6d7772', '#ffffff', 3.0],
  ['After:  focus ring   #0f6e56 on #ffffff', '#0f6e56', '#ffffff', 3.0],
];

console.log('=== Contrast verification (WCAG 2.2 AA) ===');
for (const [label, fg, bg, min] of checks) {
  const r = contrast(fg, bg);
  const status = r >= min ? 'PASS' : 'FAIL';
  console.log(`${label}  ->  ${r.toFixed(2)}:1  (min ${min.toFixed(1)}:1)  [${status}]`);
}

console.log('');
console.log('=== Triage summary (12 defects; browser axe WCAG 2.2 + Lighthouse) ===');
const findings = [
  { id: 'A11Y-01', sev: 'Blocker',  via: 'manual', wcag: '2.1.1 A',   note: 'div promo button unreachable by keyboard' },
  { id: 'A11Y-02', sev: 'Blocker',  via: 'manual', wcag: '2.4.3 A',   note: 'confirm modal lets focus leak behind dialog, ignores Escape' },
  { id: 'A11Y-03', sev: 'Blocker',  via: 'auto',   wcag: '4.1.2 A',   note: 'icon close button has no accessible name' },
  { id: 'A11Y-04', sev: 'Serious',  via: 'auto',   wcag: '1.3.1 A',   note: 'email input has no label or accessible name' },
  { id: 'A11Y-05', sev: 'Serious',  via: 'manual', wcag: '2.4.7 AA',  note: 'outline: none hides focus indicator' },
  { id: 'A11Y-06', sev: 'Serious',  via: 'manual', wcag: '1.4.1 A',   note: 'validation error shown by red border only' },
  { id: 'A11Y-07', sev: 'Serious',  via: 'auto',   wcag: '1.4.3 AA',  note: 'helper text contrast 3.13:1 < 4.50:1' },
  { id: 'A11Y-08', sev: 'Serious',  via: 'manual', wcag: '1.4.10 AA', note: '720px container overflows at 320px reflow' },
  { id: 'A11Y-09', sev: 'Moderate', via: 'auto',   wcag: '1.1.1 A',   note: 'course thumbnail missing alt attribute' },
  { id: 'A11Y-10', sev: 'Moderate', via: 'auto',   wcag: '2.5.8 AA',  note: '18x18 px close button 2px from Help (caught by WCAG 2.2 target-size)' },
  { id: 'A11Y-11', sev: 'Moderate', via: 'auto',   wcag: '2.4.3 A',   note: 'tabindex="5" jumps out of reading order (axe tabindex rule)' },
  { id: 'A11Y-12', sev: 'Minor',    via: 'manual', wcag: '1.1.1 A',   note: 'alt="IMG_4029.jpg" repeats filename next to name' },
];

for (const sev of ['Blocker', 'Serious', 'Moderate', 'Minor']) {
  const rows = findings.filter((f) => f.sev === sev);
  const autoN = rows.filter((f) => f.via === 'auto').length;
  const manN = rows.filter((f) => f.via === 'manual').length;
  console.log(`${sev.padEnd(9)} total=${String(rows.length).padStart(2)}  (auto=${autoN}, manual=${manN})`);
}

const manualBlockersAndSerious = findings.filter(
  (f) => f.via === 'manual' && (f.sev === 'Blocker' || f.sev === 'Serious')
).length;
console.log(`If you fix only automated errors -> ${manualBlockersAndSerious} Blocker/Serious defects still ship.`);
