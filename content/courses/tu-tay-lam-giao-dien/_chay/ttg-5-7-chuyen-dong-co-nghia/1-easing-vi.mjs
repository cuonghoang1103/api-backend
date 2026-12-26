// Tính chính xác quãng đường đi được theo cubic-bezier cho các đường cong giao diện.
// Dùng Newton-Raphson để giải x(t) = tỷ lệ thời gian, sau đó tính y(t).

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
  { name: '--ease-out',    pts: [0.0, 0.0, 0.2, 1.0],  role: 'Material pha vào' },
  { name: '--ease-in',     pts: [0.4, 0.0, 1.0, 1.0],  role: 'Material pha ra' },
  { name: '--ease-in-out', pts: [0.4, 0.0, 0.2, 1.0],  role: 'Material đổi chỗ' },
];

const durMs = 240;
const marks = [0.25, 0.5, 0.75];
const fmtVi = (n) => n.toFixed(1).replace('.', ',') + '%';

console.log(`Quãng đường đi được trong chuyển cảnh ${durMs} ms (cubic-bezier):`);
console.log('đường cong     ở 60 ms (25%)  ở 120 ms (50%)  ở 180 ms (75%)  vai trò');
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
