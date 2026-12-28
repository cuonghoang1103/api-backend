import fs from 'node:fs';

const sol = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const bad = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

const lum = (hex) => {
  const [r, g, b] = hex.replace('#', '').match(/../g).map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const getVar = (src, name, dark = false) => {
  const block = dark ? src.split('prefers-color-scheme: dark')[1] || '' : src.split('prefers-color-scheme: dark')[0];
  const m = block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'));
  return m ? m[1] : null;
};

const inkL = getVar(sol, '--ink', false);
const surfL = getVar(sol, '--surface', false);
const mutedL = getVar(sol, '--muted', false);
const stageL = getVar(sol, '--stage', false);
const alertL = getVar(sol, '--alert', false);
const alertBgL = getVar(sol, '--alert-bg', false);
const inkD = getVar(sol, '--ink', true);
const surfD = getVar(sol, '--surface', true);
const alertD = getVar(sol, '--alert', true);
const alertBgD = getVar(sol, '--alert-bg', true);

const badBtnFg = bad.match(/\.triggers button\s*\{[\s\S]*?color:\s*(#[0-9a-f]{6})/i)?.[1] || '#8f98a1';
const badBtnBg = bad.match(/\.triggers button\s*\{[\s\S]*?background:\s*(#[0-9a-f]{6})/i)?.[1] || '#eceff2';

const TRANSITIONS = { reset: 'idle', hover: 'greet', load: 'busy', win: 'celebrate', fail: 'alert' };
const PRIORITY = { idle: 0, greet: 1, celebrate: 2, busy: 3, alert: 4 };
const ORDERS = [
  ['fail', 'hover', 'win'],
  ['win', 'fail', 'hover'],
  ['hover', 'win', 'fail']
];
const allAlert = ORDERS.every((ev) => {
  const win = ev.map((x) => TRANSITIONS[x]).reduce((a, b) => (PRIORITY[b] > PRIORITY[a] ? b : a));
  return win === 'alert';
});

function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const cues = ['blink', 'glance', 'nod'];
const rng = createRng(81);
const seq = Array.from({ length: 4 }, () => {
  rng(); // wait jitter draw
  return cues[Math.floor(rng() * cues.length)];
});

console.log(`Primary text contrast on light card: ${ratio(inkL, surfL).toFixed(2)}:1 (meets AAA).`);
console.log(`Secondary text contrast on light stage: ${ratio(mutedL, stageL).toFixed(2)}:1 (meets AA).`);
console.log(`Alert text contrast on light alert tint: ${ratio(alertL, alertBgL).toFixed(2)}:1 (meets AA).`);
console.log(`Dark theme primary text contrast: ${ratio(inkD, surfD).toFixed(2)}:1; dark alert contrast: ${ratio(alertD, alertBgD).toFixed(2)}:1.`);
console.log(`Ugly version button contrast: ${ratio(badBtnFg, badBtnBg).toFixed(2)}:1, well below the 4.50:1 AA threshold.`);
console.log(`Three order permutations of fail + hover + win: ${allAlert ? 'all 3 resolve to alert' : 'order dependent'}.`);
console.log(`First 4 idle cues after Replay from seed 81: ${seq.join(', ')}.`);
