// chay/1-en.mjs — Compare old vs redesigned capstone checkout flow metrics
const flows = {
  before: {
    name: 'Before (12.1 audit)',
    steps: [
      { id: 'plan', inputs: 1, clicks: 1 },
      { id: 'account-gate', inputs: 4, clicks: 2 },
      { id: 'billing-address', inputs: 6, clicks: 1 },
      { id: 'coupon-page', inputs: 1, clicks: 2 },
      { id: 'order-review-vat', inputs: 0, clicks: 1 },
      { id: 'payment', inputs: 4, clicks: 1 },
    ],
    firstPriceVisibleStep: 5,
    edgeStates: { empty: false, loading: false, error: false, partial: false, success: true },
  },
  after: {
    name: 'After (12.2 redesign)',
    steps: [
      { id: 'plan-and-summary', inputs: 1, clicks: 1 },
      { id: 'contact-and-pay', inputs: 4, clicks: 2 },
      { id: 'confirmation', inputs: 0, clicks: 0 },
    ],
    firstPriceVisibleStep: 1,
    edgeStates: { empty: true, loading: true, error: true, partial: true, success: true },
  },
};

function summarize(f) {
  const inputs = f.steps.reduce((s, x) => s + x.inputs, 0);
  const clicks = f.steps.reduce((s, x) => s + x.clicks, 0);
  const states = Object.values(f.edgeStates);
  const covered = states.filter(Boolean).length;
  return {
    name: f.name,
    steps: f.steps.length,
    inputs,
    clicks,
    priceStep: f.firstPriceVisibleStep,
    states: `${covered}/${states.length}`,
  };
}

const b = summarize(flows.before);
const a = summarize(flows.after);

console.log('Flow                   Steps  Inputs  Clicks  Total shown  Edge states');
console.log('----------------------------------------------------------------------');
for (const r of [b, a]) {
  console.log(
    r.name.padEnd(23) +
    String(r.steps).padStart(5) +
    String(r.inputs).padStart(8) +
    String(r.clicks).padStart(8) +
    `step ${r.priceStep}`.padStart(13) +
    r.states.padStart(13)
  );
}
console.log(
  `Delta: -${b.steps - a.steps} steps, -${b.inputs - a.inputs} inputs, -${b.clicks - a.clicks} clicks`
);
