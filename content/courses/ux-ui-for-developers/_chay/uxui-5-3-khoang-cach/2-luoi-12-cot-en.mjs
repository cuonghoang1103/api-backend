// 12-column responsive grid widths and divisibility vs 10 columns
const vps = [
  { name: 'Desktop', w: 1248, m: 24, c: 12, g: 24 },
  { name: 'Tablet ', w: 768,  m: 24, c: 8,  g: 16 },
  { name: 'Mobile ', w: 390,  m: 16, c: 4,  g: 16 },
];
const spanPx = (colW, g, n) => colW * n + g * (n - 1);
const fmt = (n) => (Number.isInteger(n) ? `${n}px` : `${n.toFixed(1)}px`);

console.log('Screen   Inner   Cols  Gutter  1-col   Half');
for (const v of vps) {
  const inner = v.w - 2 * v.m;
  const colW = (inner - (v.c - 1) * v.g) / v.c;
  console.log(`${v.name}  ${String(inner).padStart(4)}px  ${String(v.c).padStart(4)}  ${String(v.g).padStart(4)}px  ${fmt(colW).padStart(6)}  ${fmt(spanPx(colW, v.g, v.c / 2))}`);
}
const dCol = (1200 - 11 * 24) / 12;
console.log(`Desktop spans: 4x3=${spanPx(dCol, 24, 3)}px | 3x4=${spanPx(dCol, 24, 4)}px | 8+4=${spanPx(dCol, 24, 8)}+${spanPx(dCol, 24, 4)}px`);
for (const n of [2, 3, 4, 6]) {
  const r12 = `${12 / n} cols`;
  const r10 = 10 % n === 0 ? `${10 / n} cols` : `uneven (+${10 % n})`;
  console.log(`${n} cards: 12-col=${r12.padEnd(7)} | 10-col=${r10}`);
}
