// Computes loading indicator choices (Nielsen limits + 200 ms delay guard)
// and W3C Layout Instability (CLS) scores on a 390 x 844 mobile viewport.

const latencies = [60, 180, 650, 2400, 14000];

const fmtInt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function pickLoadingUi(ms) {
  if (ms < 100) return 'none (instant feel, under 100 ms)';
  if (ms < 200) return 'none (inside 200 ms delay guard, prevents flicker)';
  if (ms <= 1000) return 'matched skeleton (keeps flow, 200 ms to 1,000 ms)';
  if (ms <= 10000) return 'matched skeleton (explicit feedback, 1 to 10 s)';
  return 'progress bar + cancel (over 10 s limit)';
}

console.log('=== Loading UI by response time ===');
for (const ms of latencies) {
  console.log(`${fmtInt(ms).padStart(6)} ms: ${pickLoadingUi(ms)}`);
}

const VIEWPORT_W = 390;
const VIEWPORT_H = 844;
const LIST_TOP = 140;
const LOADED_H = 360;
const BELOW_H = 260;

function calcCls(placeholderH) {
  const beforeStart = LIST_TOP + placeholderH;
  const beforeEnd = Math.min(VIEWPORT_H, beforeStart + BELOW_H);
  const afterStart = LIST_TOP + LOADED_H;
  const afterEnd = Math.min(VIEWPORT_H, afterStart + BELOW_H);

  const shift = Math.abs(afterStart - beforeStart);
  if (shift === 0) {
    return { shift: 0, cls: 0, rating: 'Good (0.10 or less)' };
  }

  const beforeVis = Math.max(0, beforeEnd - beforeStart);
  const afterVis = Math.max(0, afterEnd - afterStart);
  const overlapStart = Math.max(beforeStart, afterStart);
  const overlapEnd = Math.min(beforeEnd, afterEnd);
  const overlap = Math.max(0, overlapEnd - overlapStart);
  const unionH = beforeVis + afterVis - overlap;

  const impact = unionH / VIEWPORT_H;
  const distance = shift / Math.max(VIEWPORT_W, VIEWPORT_H);
  const cls = impact * distance;
  const rating =
    cls <= 0.1
      ? 'Good (0.10 or less)'
      : cls <= 0.25
        ? 'Needs improvement (0.10 to 0.25)'
        : 'Poor (above 0.25)';
  return { shift, cls, rating };
}

const cases = [
  ['No placeholder (0 px to 360 px) ', 0],
  ['Small spinner (64 px to 360 px) ', 64],
  ['Short skeleton (240 px to 360 px)', 240],
  ['Matched skel. (360 px to 360 px) ', 360],
];

console.log('\n=== Layout shift on 390 x 844 viewport ===');
for (const [label, h] of cases) {
  const r = calcCls(h);
  console.log(
    `${label} | shift ${String(r.shift).padStart(3)} px | CLS ${r.cls.toFixed(3)} | ${r.rating}`
  );
}
