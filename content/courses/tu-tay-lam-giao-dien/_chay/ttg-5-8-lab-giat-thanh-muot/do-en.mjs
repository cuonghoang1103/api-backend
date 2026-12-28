// Compute frame budgets, setInterval(16) drift, and four synthetic example traces for the math (English).
function analyzeFrames(deltas, idleMs = 16.7) {
  const sorted = [...deltas].sort((a, b) => a - b);
  const pick = (q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
  const threshold = idleMs > 25 && idleMs < 36 ? idleMs * 1.5 : 25;
  const slow = deltas.filter((v) => v > threshold).length;
  const pct = (slow / deltas.length) * 100;
  return {
    count: deltas.length,
    threshold: Number(threshold.toFixed(1)),
    slow,
    pct: Number(pct.toFixed(1)),
    p95: Number(pick(0.95).toFixed(1)),
    max: Number(sorted.at(-1).toFixed(1)),
    status: pct < 1 ? 'meets desktop (under 1%)' : pct < 5 ? 'meets weak device (under 5%)' : 'over limit (5% or higher)',
  };
}

for (const hz of [30, 60, 90, 120]) {
  console.log(`${hz} Hz display: ${(1000 / hz).toFixed(2)} ms budget per frame`);
}

const frameMs = 1000 / 60;
const hits = new Array(60).fill(0);
for (let t = 16; t <= 1000; t += 16) hits[Math.min(59, Math.floor(t / frameMs))]++;
const doubleFrames = hits.filter((n) => n >= 2).length;
const totalTicks = hits.reduce((a, b) => a + b, 0);
console.log(`One second of setInterval(16) on 60 Hz: ${totalTicks} ticks across 60 frames (${doubleFrames} frames run twice)`);
console.log(`Ten seconds in a hidden tab without pause: about 10 callbacks (versus 0 when paused)`);
console.log(`The four 20-frame traces below are synthetic examples to illustrate how thresholds and p95 work:`);

const samples = [
  ['Example stutter trace (60 Hz)', [17, 42, 18, 61, 17, 154, 19, 38, 17, 45, 16, 88, 18, 34, 17, 52, 17, 29, 18, 41], 16.7],
  ['Example steady trace (60 Hz)', [16.6, 16.7, 16.8, 16.5, 16.7, 16.9, 16.6, 16.7, 17.1, 16.6, 16.7, 16.8, 16.5, 16.7, 16.6, 16.8, 16.7, 16.6, 16.9, 16.7], 16.7],
  ['Example steady 33 ms stutter on 60 Hz', Array.from({ length: 20 }, (_, i) => 33.2 + (i % 3) * 0.2), 16.7],
  ['Example battery saver (33.4 ms idle)', Array.from({ length: 20 }, (_, i) => 33.2 + (i % 3) * 0.2), 33.4],
];

for (const [label, deltas, idleMs] of samples) {
  const r = analyzeFrames(deltas, idleMs);
  console.log(`${label}: limit ${r.threshold} ms, slow ${r.pct}% (${r.slow}/${r.count}), p95 ${r.p95} ms, max ${r.max} ms, ${r.status}`);
}
