// Analyze an array of frame deltas (in ms) from a scroll recording.
// Pass idleMs measured while the page is stationary: a true 30 Hz screen
// (idleMs ~33 ms) raises the limit to idleMs * 1.5, whereas steady 33 ms
// stutter on a 60 Hz screen (idleMs ~16.7 ms) still fails at 25 ms.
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
    status: pct < 1 ? 'meets desktop (< 1%)' : pct < 5 ? 'meets weak device (< 5%)' : 'over limit (>= 5% slow)',
  };
}

// Sample recordings (ms between requestAnimationFrame ticks)
const samples = [
  ['Before fixes (60 Hz, 5 bugs)', [17, 42, 18, 61, 17, 154, 19, 38, 17, 45, 16, 88, 18, 34, 17, 52, 17, 29, 18, 41], 16.7],
  ['After fixes  (60 Hz, 0 bugs)', [16.6, 16.7, 16.8, 16.5, 16.7, 16.9, 16.6, 16.7, 17.1, 16.6, 16.7, 16.8, 16.5, 16.7, 16.6, 16.8, 16.7, 16.6, 16.9, 16.7], 16.7],
  ['Steady 33 ms jank on 60 Hz  ', Array.from({ length: 20 }, (_, i) => 33.2 + (i % 3) * 0.2), 16.7],
  ['Battery saver (idle 33.4 ms)', Array.from({ length: 20 }, (_, i) => 33.2 + (i % 3) * 0.2), 33.4],
];

for (const [label, deltas, idleMs] of samples) {
  const r = analyzeFrames(deltas, idleMs);
  console.log(
    `${label} | limit ${String(r.threshold).padStart(4)} ms | slow ${String(r.pct).padStart(5)}% (${r.slow}/${r.count}) | p95 ${String(r.p95).padStart(5)} ms | max ${String(r.max).padStart(5)} ms | ${r.status}`
  );
}
