// Đo tương phản WCAG 2.x, số ô tick sẵn, mức đội giá ẩn và độ lệch số bước huỷ (bản tiếng Việt).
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

const fmtDec = (n, d) => n.toFixed(d).replace('.', ',');
const fmtVnd = (n) => `${n.toLocaleString('vi-VN')} đ`;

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
const jumpPct = ((deceptiveTotal - basePrice) / basePrice) * 100;

const subscribeSteps = 1;
const deceptiveCancelSteps = 5;
const honestCancelSteps = 1;

console.log(
  [
    `Nút chính (#ffffff trên #0f6e56): ${fmtDec(primaryRatio, 2)}:1 (${primaryRatio >= 4.5 ? 'đạt chuẩn AA' : 'không đạt AA'})`,
    `Liên kết huỷ gài bẫy (#aeb4b0 trên #ffffff): ${fmtDec(faintCancelRatio, 2)}:1 (${faintCancelRatio >= 4.5 ? 'đạt chuẩn AA' : 'không đạt AA, dưới 4,5:1'})`,
    `Liên kết huỷ trung thực (#59625d trên #ffffff): ${fmtDec(clearCancelRatio, 2)}:1 (${clearCancelRatio >= 4.5 ? 'đạt chuẩn AA' : 'không đạt AA'})`,
    `Số ô tick sẵn: bản gài bẫy có ${countPrechecked(deceptiveHtml)}, bản trung thực có ${countPrechecked(honestHtml)}`,
    `Tổng thanh toán so với giá gốc (${fmtVnd(basePrice)}): bản gài bẫy là ${fmtVnd(deceptiveTotal)} (+${fmtDec(jumpPct, 1)}%), bản trung thực là ${fmtVnd(honestTotal)} (+0,0%)`,
    `Số bước huỷ so với đăng ký: bản gài bẫy là ${deceptiveCancelSteps} so với ${subscribeSteps} (khó hơn ${fmtDec(deceptiveCancelSteps / subscribeSteps, 1)} lần), bản trung thực là ${honestCancelSteps} so với ${subscribeSteps} (cân bằng 1,0 lần)`,
  ].join('\n')
);
