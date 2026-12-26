// chay/3-funnel-en.mjs — Checkout conversion funnel before vs after fixing payment step
const fi = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const steps = [
  { name: '1. Pricing page', before: 2400, after: 2400 },
  { name: '2. Select plan', before: 1080, after: 1104 },
  { name: '3. Payment form', before: 540, after: 612 },
  { name: '4. Order paid', before: 216, after: 428 },
];

function report(label, key) {
  console.log(label);
  for (let i = 0; i < steps.length; i++) {
    const cur = steps[i][key];
    const prev = i === 0 ? cur : steps[i - 1][key];
    const stepRate = (cur / prev) * 100;
    const dropRate = 100 - stepRate;
    const overall = (cur / steps[0][key]) * 100;
    const detail = i === 0 ? 'entry' : `step ${stepRate.toFixed(1)}% (drop ${dropRate.toFixed(1)}%)`;
    console.log(`  ${steps[i].name.padEnd(16)} ${fi(cur).padStart(5)} | overall ${overall.toFixed(1).padStart(5)}% | ${detail}`);
  }
}

report('Before fix:', 'before');
report('After fix:', 'after');
