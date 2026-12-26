// Định luật Fitts (dạng Shannon): ID = log2(D / W + 1)
// W là bề rộng mục tiêu theo hướng tay đi tới (lấy min(w, h) cho thao tác chạm).
// Mô hình minh hoạ thời gian di chuyển: MT = a + b * ID (a = 50 ms, b = 150 ms/bit).
const a = 50;
const b = 150;
const fmtInt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const fmtDec = (n) => n.toFixed(2).replace('.', ',');

const cases = [
  { name: 'Icon bé (xa)       ', w: 18, h: 18, d: 360 },
  { name: 'Nút nhỏ (vừa)      ', w: 28, h: 28, d: 240 },
  { name: 'Vùng chạm (gần)    ', w: 48, h: 48, d: 120 },
  { name: 'Nút đáy (ngón cái) ', w: 358, h: 48, d: 72 },
];

for (const c of cases) {
  const effW = Math.min(c.w, c.h);
  const id = Math.log2(c.d / effW + 1);
  const mt = Math.round(a + b * id);
  const area = c.w * c.h;
  const wcag = effW >= 24 ? 'đạt AA  ' : 'chưa đạt';
  const touch = effW >= 44 ? 'đạt' : 'nhỏ';
  console.log(
    `${c.name} ${String(c.w).padStart(3)}x${c.h} px  D=${String(c.d).padStart(3)} px  ` +
    `ID=${fmtDec(id)} bit  MT ~${String(mt).padStart(3)} ms  ` +
    `diện tích ${fmtInt(area).padStart(6)} px2  mốc 24 px: ${wcag}  mốc 44 px: ${touch}`
  );
}
