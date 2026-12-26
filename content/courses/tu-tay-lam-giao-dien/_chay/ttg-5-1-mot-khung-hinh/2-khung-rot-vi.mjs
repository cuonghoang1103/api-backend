// So sánh 60 Hz đều, 30 Hz đều, một cú khựng 42 ms và giật định kỳ mỗi 3 khung.
// Vận tốc thẻ: 300 px/s.
const speedPxPerSec = 300;
const so = (n, d) => n.toFixed(d).replace('.', ',');

function simulate(label, hz, workMsList) {
  const vsync = 1000 / hz;
  const holds = [];
  let totalTime = 0;
  let dropped = 0;

  for (const workMs of workMsList) {
    const slots = Math.max(1, Math.ceil(workMs / vsync));
    dropped += slots - 1;
    const holdMs = slots * vsync;
    holds.push(holdMs);
    totalTime += holdMs;
  }

  const sorted = [...holds].sort((a, b) => a - b);
  const pct = (q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
  const p10 = pct(0.1);
  const p50 = pct(0.5);
  const p90 = pct(0.9);
  const max = sorted.at(-1);
  const baseStep = (speedPxPerSec * vsync) / 1000;
  const maxStep = (speedPxPerSec * max) / 1000;
  const avgFps = holds.length / (totalTime / 1000);

  console.log(
    `${label.padEnd(24)} | ` +
    `p50 ${so(p50, 1).padStart(4)} ms | ` +
    `dài nhất ${so(max, 1).padStart(4)} ms | ` +
    `p90/p10 ${so(p90 / p10, 2)}x | ` +
    `bước ${so(baseStep, 1).padStart(4)} lên ${so(maxStep, 1).padStart(4)} px | ` +
    `${String(dropped).padStart(2)} rớt (${avgFps.toFixed(0)} fps)`
  );
}

simulate('Đều 60 Hz (8 ms)', 60, Array(12).fill(8));
simulate('Đều 30 Hz (12 ms)', 30, Array(12).fill(12));
simulate('60 Hz + một cú 42 ms', 60, [8, 8, 8, 42, 8, 8, 8, 8, 8, 8, 8, 8]);
simulate('60 Hz + giật mỗi 3 khung', 60, [8, 8, 22, 8, 8, 22, 8, 8, 22, 8, 8, 22]);
