// chay/1-vi.mjs — So sánh chỉ số luồng thanh toán trước và sau thiết kế lại
const flows = {
  before: {
    name: 'Trước (báo cáo 12.1)',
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
    name: 'Sau (thiết kế lại 12.2)',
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

console.log('Luồng                     Số bước  Ô nhập  Cú bấm  Hiện tổng tiền  Trạng thái rìa');
console.log('---------------------------------------------------------------------------------');
for (const r of [b, a]) {
  console.log(
    r.name.padEnd(26) +
    String(r.steps).padStart(7) +
    String(r.inputs).padStart(8) +
    String(r.clicks).padStart(8) +
    `bước ${r.priceStep}`.padStart(16) +
    r.states.padStart(16)
  );
}
console.log(
  `Chênh lệch: giảm ${b.steps - a.steps} bước, giảm ${b.inputs - a.inputs} ô nhập, giảm ${b.clicks - a.clicks} cú bấm`
);
