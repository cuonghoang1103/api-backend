// Simulates steady-state setInterval(16 ms), setInterval(17 ms), and requestAnimationFrame against 60 Hz VSync (16.67 ms).
// Skips the 1st second to exclude startup phase bias (where setInterval(17) leaves slot 0 empty).
const REFRESH_HZ = 60;
const VSYNC_MS = 1000 / REFRESH_HZ;
const WARMUP_MS = 1000;
const MEASURE_SEC = 600;
const TOTAL_SLOTS = REFRESH_HZ * MEASURE_SEC;

function simulateInterval(intervalMs) {
  const hits = Array(TOTAL_SLOTS).fill(0);
  const endMs = WARMUP_MS + MEASURE_SEC * 1000;
  for (let t = intervalMs; t < endMs; t += intervalMs) {
    if (t >= WARMUP_MS) {
      const idx = Math.floor((t - WARMUP_MS) / VSYNC_MS);
      if (idx < TOTAL_SLOTS) hits[idx] += 1;
    }
  }
  return {
    total: hits.reduce((a, b) => a + b, 0) / MEASURE_SEC,
    zero: hits.filter((n) => n === 0).length / MEASURE_SEC,
    one: hits.filter((n) => n === 1).length / MEASURE_SEC,
    two: hits.filter((n) => n >= 2).length / MEASURE_SEC,
  };
}

const r16 = simulateInterval(16);
const r17 = simulateInterval(17);

console.log(`Display: 60 Hz (${VSYNC_MS.toFixed(2)} ms/frame), steady state (${MEASURE_SEC} s avg, skipping 1st s)`);
console.log(`setInterval(16 ms):    ${r16.total.toFixed(2)} runs/s | 1-hit: ${r16.one.toFixed(2)} | 2-hit (wasted): ${r16.two.toFixed(2)} | 0-hit (stale): ${r16.zero.toFixed(2)}`);
console.log(`setInterval(17 ms):    ${r17.total.toFixed(2)} runs/s | 1-hit: ${r17.one.toFixed(2)} | 2-hit (wasted): ${r17.two.toFixed(2)} | 0-hit (stale): ${r17.zero.toFixed(2)}`);
console.log(`requestAnimationFrame: 60.00 runs/s | 1-hit: 60.00 | 2-hit (wasted): 0.00 | 0-hit (stale): 0.00`);
