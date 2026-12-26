// Audits WCAG 2.x contrast, pre-checked opt-ins, hidden fees and cancel asymmetry (English).
function channel(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const deceptiveHtml = `
  <form class="checkout">
    <label><input type="checkbox" name="support" checked> Priority support (+49,000 VND)</label>
    <label><input type="checkbox" name="promo" checked> Partner marketing emails</label>
    <button class="primary">Keep Pro plan</button>
    <a class="cancel-faint" href="/cancel-step-1">No thanks, I prefer working slower</a>
  </form>
`;

const honestHtml = `
  <form class="checkout">
    <label><input type="checkbox" name="support"> Add priority support (+49,000 VND)</label>
    <label><input type="checkbox" name="promo"> Send occasional product updates</label>
    <button class="primary">Keep Pro plan</button>
    <a class="cancel-clear" href="/cancel-confirm">Cancel plan</a>
  </form>
`;

const countPrechecked = (html) => (html.match(/<input\b[^>]*type="checkbox"[^>]*\bchecked\b/gi) ?? []).length;

const primaryRatio = contrast('#ffffff', '#0f6e56');
const faintCancelRatio = contrast('#aeb4b0', '#ffffff');
const clearCancelRatio = contrast('#59625d', '#ffffff');

const basePrice = 199000;
const deceptiveTotal = basePrice + 49000 + 20000;
const honestTotal = basePrice;
const jumpPct = (((deceptiveTotal - basePrice) / basePrice) * 100).toFixed(1);

const subscribeSteps = 1;
const deceptiveCancelSteps = 5;
const honestCancelSteps = 1;

console.log(
  [
    `Primary button (#ffffff on #0f6e56): ${primaryRatio.toFixed(2)}:1 (${primaryRatio >= 4.5 ? 'meets AA' : 'below AA'})`,
    `Deceptive cancel link (#aeb4b0 on #ffffff): ${faintCancelRatio.toFixed(2)}:1 (${faintCancelRatio >= 4.5 ? 'meets AA' : 'below AA, under 4.5:1'})`,
    `Honest cancel link (#59625d on #ffffff): ${clearCancelRatio.toFixed(2)}:1 (${clearCancelRatio >= 4.5 ? 'meets AA' : 'below AA'})`,
    `Pre-checked opt-ins: deceptive has ${countPrechecked(deceptiveHtml)}, honest has ${countPrechecked(honestHtml)}`,
    `Checkout total vs headline (${basePrice.toLocaleString('en-US')} VND): deceptive is ${deceptiveTotal.toLocaleString('en-US')} VND (+${jumpPct}%), honest is ${honestTotal.toLocaleString('en-US')} VND (+0.0%)`,
    `Cancel vs subscribe steps: deceptive is ${deceptiveCancelSteps} vs ${subscribeSteps} (${(deceptiveCancelSteps / subscribeSteps).toFixed(1)}x harder), honest is ${honestCancelSteps} vs ${subscribeSteps} (1.0x symmetric)`,
  ].join('\n')
);
