// Compare steady 60 Hz, steady 30 Hz, a single 42 ms spike, and periodic layout jank.
// Card velocity: 300 px/s.
const speedPxPerSec = 300;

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
    `${label.padEnd(25)} | ` +
    `p50 ${p50.toFixed(1).padStart(4)} ms | ` +
    `max ${max.toFixed(1).padStart(4)} ms | ` +
    `p90/p10 ${(p90 / p10).toFixed(2)}x | ` +
    `step ${baseStep.toFixed(1).padStart(4)} to ${maxStep.toFixed(1).padStart(4)} px | ` +
    `${String(dropped).padStart(2)} drop (${avgFps.toFixed(0)} fps)`
  );
}

simulate('Steady 60 Hz (8 ms)', 60, Array(12).fill(8));
simulate('Steady 30 Hz (12 ms)', 30, Array(12).fill(12));
simulate('60 Hz + one 42 ms spike', 60, [8, 8, 8, 42, 8, 8, 8, 8, 8, 8, 8, 8]);
simulate('60 Hz + jank every 3rd', 60, [8, 8, 22, 8, 8, 22, 8, 8, 22, 8, 8, 22]);
