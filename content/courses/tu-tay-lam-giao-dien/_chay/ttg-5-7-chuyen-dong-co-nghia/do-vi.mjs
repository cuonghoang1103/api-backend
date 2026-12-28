// Tính quãng đường cubic-bezier, số khung hình và thời gian dừng của danh sách thẻ.

function cubicCoord(t, p1, p2) {
  const u = 1 - t;
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
}

function cubicDeriv(t, p1, p2) {
  const u = 1 - t;
  return 3 * u * u * p1 + 6 * u * t * (p2 - p1) + 3 * t * t * (1 - p2);
}

function solveBezierY(x, x1, y1, x2, y2) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let t = x;
  for (let i = 0; i < 12; i++) {
    const err = cubicCoord(t, x1, x2) - x;
    if (Math.abs(err) < 1e-7) break;
    const d = cubicDeriv(t, x1, x2);
    if (Math.abs(d) < 1e-7) break;
    t -= err / d;
    if (t < 0) t = 0;
    if (t > 1) t = 1;
  }
  return cubicCoord(t, y1, y2);
}

const curves = [
  { name: 'linear',        pts: [0.0, 0.0, 1.0, 1.0],  role: 'tốc độ đều' },
  { name: 'css ease-out',  pts: [0.0, 0.0, 0.58, 1.0], role: 'từ khoá CSS mặc định' },
  { name: '--ease-out',    pts: [0.0, 0.0, 0.2, 1.0],  role: 'pha vào chậm dần' },
  { name: '--ease-in',     pts: [0.4, 0.0, 1.0, 1.0],  role: 'pha ra tăng tốc' },
  { name: '--ease-in-out', pts: [0.4, 0.0, 0.2, 1.0],  role: 'đổi chỗ trên màn hình' },
];

const marks = [0.25, 0.5, 0.75];
const fmtVi = (n) => n.toFixed(1).replace('.', ',') + '%';

console.log('Quãng đường đi được trong chuyển cảnh 220 ms (cubic-bezier):');
console.log('đường cong     ở 55 ms (25%)  ở 110 ms (50%)  ở 165 ms (75%)  vai trò');
for (const c of curves) {
  const [x1, y1, x2, y2] = c.pts;
  const vals = marks.map((m) => fmtVi(solveBezierY(m, x1, y1, x2, y2) * 100));
  console.log(
    c.name.padEnd(14) +
    vals[0].padStart(14) +
    vals[1].padStart(16) +
    vals[2].padStart(16) +
    '  ' + c.role
  );
}

console.log('');
const durations = [
  { label: 'phản hồi bấm nút',     ms: 90 },
  { label: 'đóng hộp thoại',       ms: 160 },
  { label: 'mở hộp thoại và thẻ',  ms: 220 },
  { label: 'ngăn kéo trượt lớn',   ms: 280 },
];

console.log('Số khung hình tương ứng (màn 60 Hz là 16,67 ms, màn 120 Hz là 8,33 ms):');
for (const d of durations) {
  const f60 = Math.round(d.ms / (1000 / 60));
  const f120 = Math.round(d.ms / (1000 / 120));
  console.log(
    `${d.label.padEnd(22)} ${String(d.ms).padStart(3)} ms: ${String(f60).padStart(2)} khung ở 60 Hz, ${String(f120).padStart(2)} khung ở 120 Hz`
  );
}

console.log('');
console.log('Thời điểm thẻ cuối đứng yên (mỗi thẻ chạy 220 ms):');
const itemDur = 220;
const counts = [6, 12, 24];
const strategies = [
  { name: 'bước 80 ms không trần',   delay: (i) => i * 80 },
  { name: 'bước 30 ms không trần',   delay: (i) => i * 30 },
  { name: 'bước 30 ms, trần 150 ms', delay: (i) => Math.min(i * 30, 150) },
];

console.log('cách dàn nhịp                6 thẻ     12 thẻ     24 thẻ');
for (const s of strategies) {
  const cols = counts.map((n) => `${s.delay(n - 1) + itemDur} ms`.padStart(10));
  console.log(s.name.padEnd(24) + cols.join(' '));
}
