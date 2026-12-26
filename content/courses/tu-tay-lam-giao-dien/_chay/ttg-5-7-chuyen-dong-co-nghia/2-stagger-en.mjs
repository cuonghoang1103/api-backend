// Computes frame budgets and total stagger arrival times for list choreography.

const durations = [
  { label: 'micro (toggle, press)', ms: 100 },
  { label: 'medium (modal, menu)',  ms: 200 },
  { label: 'large (drawer, sheet)', ms: 280 },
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
  { name: 'uncapped 60ms step',   delay: (i) => i * 60 },
  { name: 'uncapped 30ms step',   delay: (i) => i * 30 },
  { name: '30ms step, cap 150ms', delay: (i) => Math.min(i * 30, 150) },
];

console.log('strategy               6 cards   12 cards   24 cards');
for (const s of strategies) {
  const cols = counts.map((n) => `${s.delay(n - 1) + itemDur} ms`.padStart(10));
  console.log(s.name.padEnd(21) + cols.join(' '));
}
