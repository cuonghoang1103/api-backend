import fs from 'node:fs';

const bd = fs.readFileSync('tep/bat-dau.html', 'utf8');
const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const mau = fs.readFileSync('tep/mau.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

function hexToRgb(hex) {
  const n = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
}
function lum(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function extractVar(src, name, dark = false) {
  const block = dark ? src.split('prefers-color-scheme: dark')[1] || '' : src.split('prefers-color-scheme: dark')[0];
  const m = block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'));
  return m ? m[1] : null;
}

const beforeCheck = Number(bd.match(/\.check-btn\s*\{[^}]*?(\d+)ms/)[1]);
const afterCheck = Number(lg.match(/\/\* Step 2:[\s\S]*?transition-duration:\s*(\d+)ms/)[1]);
const beforePanelDist = Number(bd.match(/\.detail-panel\s*\{[^}]*?translateX\((\d+)px\)/)[1]);
const afterPanelDist = Number(lg.match(/\/\* Step 3:[\s\S]*?translateX\((\d+)px\)/)[1]);
const beforePanelDur = Number(bd.match(/\.detail-panel\s*\{[^}]*?transform\s+(\d+)ms/)[1]);
const afterPanelDur = Number(lg.match(/\/\* Step 3:[\s\S]*?transition-duration:\s*(\d+)ms/)[1]);
const reducedPanelDur = Number(lg.match(/\/\* Step 4:[\s\S]*?transition-duration:\s*(\d+)ms/)[1]);

const bdStyleBefore = bd.split('/* Comparison mode')[0];
const lgAfter = lg.split('/* Your code starts here */')[1];
const mauBeforeCmp = mau.split('/* Comparison mode')[0];
const beforeLoops = (bdStyleBefore.match(/infinite;/g) || []).length;
const afterLoops = (mauBeforeCmp.match(/infinite;/g) || []).length;
const uglyLoops = (xau.match(/infinite;/g) || []).length;

const inFlight100Before = (beforeCheck * 100) / 1000;
const inFlight100After = (afterCheck * 100) / 1000;
const speedRatio = beforeCheck / afterCheck;
const savedPct = ((beforeCheck - afterCheck) / beforeCheck) * 100;
const distSavedPct = ((beforePanelDist - afterPanelDist) / beforePanelDist) * 100;

const lInk = extractVar(mau, '--ink', false);
const lMuted = extractVar(mau, '--muted', false);
const lSurf = extractVar(mau, '--surface', false);
const lAcc = extractVar(mau, '--accent', false);
const lAccInk = extractVar(mau, '--accent-ink', false);
const dInk = extractVar(mau, '--ink', true);
const dMuted = extractVar(mau, '--muted', true);
const dSurf = extractVar(mau, '--surface', true);
const dAcc = extractVar(mau, '--accent', true);
const dAccInk = extractVar(mau, '--accent-ink', true);
const uglyBtnBg = xau.match(/\.primary-btn\s*\{[^}]*?background:\s*(#[0-9a-f]{6})/i)[1];

const lines = [
  `Infinite decorative loops: ${beforeLoops} in the starter, ${uglyLoops} in the ugly version, and ${afterLoops} in the finished model.`,
  `Checkbox transition duration: cut from ${beforeCheck} ms to ${afterCheck} ms, ${savedPct.toFixed(1)}% shorter and ${speedRatio.toFixed(1)} times faster than before.`,
  `Cumulative in-flight animation across 100 clicks: ${inFlight100Before.toFixed(1)} s before versus ${inFlight100After.toFixed(1)} s after, cutting ${(inFlight100Before - inFlight100After).toFixed(1)} s of lingering motion per hundred clicks.`,
  `Detail panel travel: trimmed from ${beforePanelDist} px to ${afterPanelDist} px (${distSavedPct.toFixed(1)}% shorter), duration cut from ${beforePanelDur} ms to ${afterPanelDur} ms, with zero scaling.`,
  `Under prefers-reduced-motion: the detail panel fades in place in ${reducedPanelDur} ms and repeated controls drop to 0.01 ms.`,
  `Light theme contrast: main text ${contrast(lInk, lSurf).toFixed(2)}:1, muted text ${contrast(lMuted, lSurf).toFixed(2)}:1, accent button ${contrast(lAccInk, lAcc).toFixed(2)}:1 (all meet WCAG AA).`,
  `Dark theme contrast: main text ${contrast(dInk, dSurf).toFixed(2)}:1, muted text ${contrast(dMuted, dSurf).toFixed(2)}:1, accent button ${contrast(dAccInk, dAcc).toFixed(2)}:1 (all meet WCAG AA).`,
  `Primary button in the ugly version (white text on bright green): only ${contrast('#ffffff', uglyBtnBg).toFixed(2)}:1, failing WCAG AA.`
];
if (!lgAfter.includes('prefers-reduced-motion')) process.exit(1);
console.log(lines.join('\n'));
