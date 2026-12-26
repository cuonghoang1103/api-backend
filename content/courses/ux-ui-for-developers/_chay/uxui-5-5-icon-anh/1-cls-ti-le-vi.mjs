// chay/1-cls-ti-le-vi.mjs — Tính CLS hai chiều giữa ảnh chưa giữ chỗ và ảnh đã khoá tỉ lệ
// Theo công thức bản nháp WICG Layout Instability: điểm = impact_fraction * distance_fraction

const cases = [
  { name: 'Điện thoại 390x844 (1 cột)', vw: 390, vh: 844, shiftedW: 358, imgW: 358, topY: 72, contentH: 420 },
  { name: 'Máy tính 1280x720 (bài viết)', vw: 1280, vh: 720, shiftedW: 720, imgW: 720, topY: 80, contentH: 360 },
];

const ratios = [
  { label: '16:9', w: 16, h: 9 },
  { label: '4:3', w: 4, h: 3 },
];

const soVi = (n, d) => n.toFixed(d).replace('.', ',');

function computeCls(c, imgH) {
  const prevTop = Math.max(0, c.topY);
  const prevBot = Math.min(c.vh, c.topY + c.contentH);
  const currTop = Math.max(0, c.topY + imgH);
  const currBot = Math.min(c.vh, c.topY + imgH + c.contentH);
  const prevH = Math.max(0, prevBot - prevTop);
  const currH = Math.max(0, currBot - currTop);
  const overlapH = Math.max(0, Math.min(prevBot, currBot) - Math.max(prevTop, currTop));
  const impactedH = prevH + currH - overlapH;
  const impactFraction = (c.shiftedW * impactedH) / (c.vw * c.vh);
  const distanceFraction = imgH / Math.max(c.vw, c.vh);
  return impactFraction * distanceFraction;
}

function xepHang(cls) {
  if (cls <= 0.1) return 'tốt (<= 0,10)';
  if (cls <= 0.25) return 'cần cải thiện';
  return 'kém (> 0,25)';
}

console.log('Khung nhìn                    Tỉ lệ  Độ tụt   CLS chưa giữ  Đánh giá       CLS đã khoá');
for (const c of cases) {
  for (const r of ratios) {
    const imgH = Math.round((c.imgW * r.h) / r.w);
    const bad = computeCls(c, imgH);
    const good = computeCls(c, 0);
    console.log(
      [
        c.name.padEnd(29),
        r.label.padEnd(6),
        (`${imgH} px`).padEnd(8),
        soVi(bad, 3).padEnd(13),
        xepHang(bad).padEnd(14),
        soVi(good, 3),
      ].join(' '),
    );
  }
}
