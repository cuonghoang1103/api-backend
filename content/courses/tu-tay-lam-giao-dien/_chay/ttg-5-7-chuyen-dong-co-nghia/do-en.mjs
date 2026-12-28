// Computes exact cubic-bezier progress, frame budgets, and card stagger settle times.

function cubicCoord(t, p1, p2) {
  const u = 1 - t;
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
}

function cubicDeriv(t, p1, p2) {
  const u = 1 - t;
  return 3 * u * u * p1 + 6 * u * t * (p2 - p1) + 3 * t * t * (1 - p2);
}

function solveBezierY(x, x1, y1, x2, y2) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let t = x;
  for (let i = 0; i < 12; i++) {
    const err = cubicCoord(t, x1, x2) - x;
    if (Math.abs(err) < 1e-7) break;
    const d = cubicDeriv(t, x1, x2);
    if (Math.abs(d) < 1e-7) break;
    t -= err / d;
    if (t < 0) t = 0;
    if (t > 1) t = 1;
  }
  return cubicCoord(t, y1, y2);
}

const curves = [
  { name: 'linear',        pts: [0.0, 0.0, 1.0, 1.0],  role: 'constant speed' },
  { name: 'css ease-out',  pts: [0.0, 0.0, 0.58, 1.0], role: 'CSS keyword (0,0,0.58,1)' },
  { name: '--ease-out',    pts: [0.0, 0.0, 0.2, 1.0],  role: 'enter deceleration (0,0,0.2,1)' },
  { name: '--ease-in',     pts: [0.4, 0.0, 1.0, 1.0],  role: 'exit acceleration (0.4,0,1,1)' },
  { name: '--ease-in-out', pts: [0.4, 0.0, 0.2, 1.0],  role: 'on-screen move (0.4,0,0.2,1)' },
];

const marks = [0.25, 0.5, 0.75];

console.log('Distance covered during a 220 ms transition (cubic-bezier):');
console.log('curve          at 55ms (25%)  at 110ms (50%)  at 165ms (75%)  role');
for (const c of curves) {
  const [x1, y1, x2, y2] = c.pts;
  const vals = marks.map((m) => (solveBezierY(m, x1, y1, x2, y2) * 100).toFixed(1) + '%');
  console.log(
    c.name.padEnd(14) +
    vals[0].padStart(14) +
    vals[1].padStart(16) +
    vals[2].padStart(16) +
    '  ' + c.role
  );
}

console.log('');
const durations = [
  { label: 'button press feedback', ms: 90 },
  { label: 'dialog exit',           ms: 160 },
  { label: 'dialog and card enter', ms: 220 },
  { label: 'large side drawer',     ms: 280 },
];

console.log('Duration in frames (60 Hz = 16.67 ms, 120 Hz = 8.33 ms):');
for (const d of durations) {
  const f60 = Math.round(d.ms / (1000 / 60));
  const f120 = Math.round(d.ms / (1000 / 120));
  console.log(
    `${d.label.padEnd(23)} ${String(d.ms).padStart(3)} ms: ${String(f60).padStart(2)} frames at 60 Hz, ${String(f120).padStart(2)} frames at 120 Hz`
  );
}

console.log('');
console.log('Total time until the last card settles (item duration = 220 ms):');
const itemDur = 220;
const counts = [6, 12, 24];
const strategies = [
  { name: 'uncapped 80ms step',   delay: (i) => i * 80 },
  { name: 'uncapped 30ms step',   delay: (i) => i * 30 },
  { name: '30ms step, cap 150ms', delay: (i) => Math.min(i * 30, 150) },
];

console.log('strategy               6 cards   12 cards   24 cards');
for (const s of strategies) {
  const cols = counts.map((n) => `${s.delay(n - 1) + itemDur} ms`.padStart(10));
  console.log(s.name.padEnd(21) + cols.join(' '));
}
