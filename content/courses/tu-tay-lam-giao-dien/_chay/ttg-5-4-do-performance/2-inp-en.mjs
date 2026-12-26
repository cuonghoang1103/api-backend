// Breaks down Interaction to Next Paint (INP) into its three phases
// and classifies each click against the Core Web Vitals thresholds (200 ms / 500 ms).

function classifyINP(ms) {
  if (ms <= 200) return 'Good (<= 200 ms)';
  if (ms <= 500) return 'Needs improvement (200-500 ms)';
  return 'Poor (> 500 ms)';
}

const clicks = [
  { name: 'clean-filter-click', inputDelay: 12, processing: 24, presentation: 18 },
  { name: 'queued-behind-long-task', inputDelay: 165, processing: 32, presentation: 21 },
  { name: 'heavy-sync-filter-render', inputDelay: 18, processing: 230, presentation: 64 },
  { name: 'huge-dom-restyle-click', inputDelay: 25, processing: 390, presentation: 125 },
];

for (const c of clicks) {
  const total = c.inputDelay + c.processing + c.presentation;
  console.log(
    `${c.name.padEnd(25)} | input ${String(c.inputDelay).padStart(3)} ms + work ${String(c.processing).padStart(3)} ms + paint ${String(c.presentation).padStart(3)} ms = ${String(total).padStart(3)} ms | ${classifyINP(total)}`
  );
}
