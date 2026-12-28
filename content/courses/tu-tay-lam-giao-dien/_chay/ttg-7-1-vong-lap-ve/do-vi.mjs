// Tính toán thật cho bài 7.1 — Vòng lặp vẽ (bản tiếng Việt)
const w = 836;
const h = 417;
const defPx = 300 * 150;
const px1 = w * h;
const px2 = (w * 2) * (h * 2);
const px3 = (w * 3) * (h * 3);

const fmtInt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const fmtDec = (n, d = 2) => n.toFixed(d).replace('.', ',');

// Mô phỏng hạt sáng chính (x0 = 120 px, vx = 36 px/s)
const x0 = 120;
const vx = 36;
const stepWithDt = (frames, hz) => {
  let x = x0;
  const dt = 1 / hz;
  for (let i = 0; i < frames; i++) x += vx * dt;
  return x;
};
const stepFixed = (frames, perFrame) => x0 + frames * perFrame;

const x60_3 = stepWithDt(3, 60);
const x60_1s = stepWithDt(60, 60);
const x120_6 = stepWithDt(6, 120);
const x120_1s = stepWithDt(120, 120);
const fix60 = stepFixed(60, 0.6);
const fix120 = stepFixed(120, 0.6);
const jumpRaw = vx * 10;
const jumpCap = vx * 0.05;

// Tính độ tương phản WCAG 2.1 của bảng màu thật trong mau.html
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};
const cr = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const lines = [
  `Khung vẽ mặc định 300×150 có ${fmtInt(defPx)} điểm ảnh, bị kéo giãn ${fmtDec(px1 / defPx)} lần khi đặt vào hộp ${w}×${h}.`,
  `Đặt lại kích thước ở mật độ 1x cho ${fmtInt(px1)} điểm ảnh, mật độ 2x cho ${fmtInt(px2)} điểm ảnh (gấp 4 lần), và 3x không kẹp lên tới ${fmtInt(px3)} điểm ảnh (gấp 9 lần).`,
  `Hạt sáng chính (bắt đầu 120 px, tốc độ 36 px mỗi giây) dùng bước thời gian dt: sau 0,05 giây ở 60 Hz và 120 Hz đều ở ${fmtDec(x60_3)} px; sau 1 giây đều ở ${fmtDec(x60_1s)} px (độ lệch ${fmtDec(Math.abs(x60_1s - x120_1s))} px).`,
  `Nếu cộng cố định 0,60 px mỗi khung: sau 1 giây màn 60 Hz tới ${fmtDec(fix60)} px còn màn 120 Hz vọt tới ${fmtDec(fix120)} px (lệch ${fmtDec(fix120 - fix60)} px, nhanh gấp đôi).`,
  `Nếu trình duyệt bị khựng 10 giây khi đang chạy: không kẹp thì hạt nhảy ${fmtDec(jumpRaw)} px trong một khung; kẹp tối đa 0,05 giây thì bước nhảy lớn nhất chỉ ${fmtDec(jumpCap)} px.`,
  `Tương phản bảng màu mẫu: chữ chính trên nền sáng đạt ${fmtDec(cr('#1b2126', '#ffffff'))} lần, chữ phụ đạt ${fmtDec(cr('#525c65', '#ffffff'))} lần, màu nhấn đạt ${fmtDec(cr('#0f6e56', '#ffffff'))} lần; chữ chính nền tối đạt ${fmtDec(cr('#eaedf0', '#181f26'))} lần, sao sáng trên trời đêm đạt ${fmtDec(cr('#f4f1e6', '#132030'))} lần.`
];

console.log(lines.join('\n'));
