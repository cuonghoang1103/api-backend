// Cận trên mô hình số lượt đọc điểm ảnh của thanh dính 64 px khi cuộn ở 60 fps
// Mô hình: làm mờ Gauss tách 2 lượt chưa tối ưu, cắt ở +/-2 sigma (4*sigma + 1 mẫu mỗi chiều)
// Lưu ý: bộ vẽ thật như Skia giảm mẫu hoặc xấp xỉ khi sigma lớn, nên đây là cận trên mô hình.
const fps = 60;
const sigmaCss = 16;
const fmtInt = (n) => Math.round(n).toLocaleString('vi-VN');
const fmtDec = (n, d) => n.toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });

function calc(label, cssW, cssH, dpr) {
  const devPx = cssW * dpr * cssH * dpr;
  const sigmaDev = sigmaCss * dpr;
  const tapsPerAxis = 4 * sigmaDev + 1;
  const blurTaps = tapsPerAxis * 2;
  const blurPerFrame = devPx * blurTaps;
  const blurPerSec = blurPerFrame * fps;
  return { label, devPx, blurTaps, blurPerFrame, blurPerSec };
}

const rows = [
  calc('1366x64 DPR 1 (2 lượt +/-2 sigma)', 1366, 64, 1),
  calc('1440x64 DPR 2 (2 lượt +/-2 sigma)', 1440, 64, 2),
];

console.log('Cận trên mô hình (Gauss 2 lượt chưa tối ưu, sigma = 16 px):');
for (const r of rows) {
  const perF = fmtDec(r.blurPerFrame / 1e6, 1).padStart(4);
  const perS = fmtInt(r.blurPerSec / 1e6).padStart(5);
  console.log(`${r.label.padEnd(38)}: ${fmtInt(r.devPx).padStart(7)} điểm ảnh x ${String(r.blurTaps).padStart(3)} mẫu = ${perF} triệu lượt đọc/khung (${perS} triệu/giây ở 60 fps)`);
}
const dpr1 = rows[0].devPx;
console.log(`${'1366x64 DPR 1 (độ đục 0,94, không mờ)'.padEnd(38)}: ${fmtInt(dpr1).padStart(7)} điểm ảnh x   1 phép trộn = ${fmtDec(dpr1 / 1e6, 2)} triệu lượt đọc/khung (không lượt làm mờ)`);
console.log(`${'1366x64 DPR 1 (nền đặc hoàn toàn)'.padEnd(38)}: ${fmtInt(dpr1).padStart(7)} điểm ảnh x   0 lượt đọc  = ${fmtDec(0, 2)} triệu lượt đọc nền/khung`);
