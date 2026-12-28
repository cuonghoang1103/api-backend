// Compute frame budgets across refresh rates and puck steps across our 260 px, 2 s track.
const overheadMs = 4.0;
const rates = [30, 60, 120, 144];

console.log('Per-frame budget (leaving 4 ms for browser housekeeping):');
for (const hz of rates) {
  const budget = 1000 / hz;
  const app = budget - overheadMs;
  const drop12 = Math.ceil((12 + overheadMs) / budget) - 1;
  const drop45 = Math.ceil((45 + overheadMs) / budget) - 1;
  const f = (n) => (n === 1 ? '1 frame' : `${n} frames`);
  console.log(
    `At ${hz} Hz the budget is ${budget.toFixed(2)} ms, leaving ${app.toFixed(2)} ms for code; ` +
    `a 12 ms task drops ${f(drop12)}, and a 45 ms block drops ${f(drop45)}.`
  );
}

console.log('');
console.log('Four runs of 12 frames each at 130 px per second:');
const speed = 260 / 2;

function run(label, hz, works) {
  const vsync = 1000 / hz;
  let dropped = 0;
  let totalMs = 0;
  const holds = works.map((w) => {
    const slots = Math.max(1, Math.ceil(w / vsync));
    dropped += slots - 1;
    const h = slots * vsync;
    totalMs += h;
    return h;
  });
  const sorted = [...holds].sort((a, b) => a - b);
  const p50 = sorted[Math.floor(0.5 * sorted.length)];
  const max = sorted.at(-1);
  const baseStep = (speed * vsync) / 1000;
  const maxStep = (speed * max) / 1000;
  const avgFps = holds.length / (totalMs / 1000);
  console.log(
    `${label}: median ${p50.toFixed(1)} ms, longest ${max.toFixed(1)} ms, ` +
    `normal step ${baseStep.toFixed(2)} px jumping up to ${maxStep.toFixed(2)} px, ` +
    `${dropped} dropped frames (average ${Math.round(avgFps)} fps).`
  );
}

run('Steady 60 Hz (8 ms work)', 60, Array(12).fill(8));
run('Steady 30 Hz (12 ms work)', 30, Array(12).fill(12));
run('60 Hz with one 45 ms block', 60, [8, 8, 8, 49, 8, 8, 8, 8, 8, 8, 8, 8]);
run('60 Hz with jank every 3rd frame (22 ms)', 60, [8, 8, 22, 8, 8, 22, 8, 8, 22, 8, 8, 22]);
