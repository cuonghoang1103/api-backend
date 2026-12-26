// Fitts's Law (Shannon formulation): ID = log2(D / W + 1)
// W is the effective target width along the approach axis (min(w, h) for touch reach).
// Illustrative movement-time model: MT = a + b * ID (a = 50 ms, b = 150 ms/bit).
const a = 50;
const b = 150;
const fmtInt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const cases = [
  { name: 'Tiny icon (far)     ', w: 18, h: 18, d: 360 },
  { name: 'Small button (mid)  ', w: 28, h: 28, d: 240 },
  { name: 'Touch target (near) ', w: 48, h: 48, d: 120 },
  { name: 'Mobile CTA (thumb)  ', w: 358, h: 48, d: 72 },
];

for (const c of cases) {
  const effW = Math.min(c.w, c.h);
  const id = Math.log2(c.d / effW + 1);
  const mt = Math.round(a + b * id);
  const area = c.w * c.h;
  const wcag = effW >= 24 ? 'AA   ' : 'under';
  const touch = effW >= 44 ? 'ok' : 'low';
  console.log(
    `${c.name} ${String(c.w).padStart(3)}x${c.h} px  D=${String(c.d).padStart(3)} px  ` +
    `ID=${id.toFixed(2)} bits  MT ~${String(mt).padStart(3)} ms  ` +
    `area ${fmtInt(area).padStart(6)} px2  24 px: ${wcag}  44 px: ${touch}`
  );
}
