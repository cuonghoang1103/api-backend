// Computes frame counts at 60 Hz and 120 Hz for common prototype transition durations.
const cases = [
  ['Micro state (toggle)', 150],
  ['Screen / drawer', 220],
  ['Modal / sheet', 280],
  ['Too slow (feels laggy)', 650],
];

for (const [label, ms] of cases) {
  const f60 = (ms / (1000 / 60)).toFixed(1);
  const f120 = (ms / (1000 / 120)).toFixed(1);
  console.log(`${label.padEnd(24)} ${String(ms).padStart(3)} ms | 60 Hz: ${f60.padStart(4)} frames | 120 Hz: ${f120.padStart(4)} frames`);
}
