// Tính Constraint ngang khi thanh tiêu đề 390 px kéo rộng lên 768 px.
const baseW = 390;
const targetW = 768;

function applyConstraint(item, mode, fromW, toW) {
  const rightMargin = fromW - (item.x + item.w);
  const centerOffset = (item.x + item.w / 2) - fromW / 2;
  if (mode === 'left') return { x: item.x, w: item.w };
  if (mode === 'right') return { x: toW - rightMargin - item.w, w: item.w };
  if (mode === 'left-right') return { x: item.x, w: Math.max(0, toW - item.x - rightMargin) };
  if (mode === 'center') return { x: Math.round(toW / 2 + centerOffset - item.w / 2), w: item.w };
  const ratio = toW / fromW;
  return { x: Math.round(item.x * ratio), w: Math.round(item.w * ratio) };
}

const layers = [
  { name: 'logo', x: 16, w: 36 },
  { name: 'input', x: 68, w: 246 },
  { name: 'close', x: 330, w: 44 },
];

const scenarios = [
  { label: 'Mặc định (ghim trái cả ba)', modes: ['left', 'left', 'left'] },
  { label: 'Bẫy phóng theo tỉ lệ (cả ba)', modes: ['scale', 'scale', 'scale'] },
  { label: 'Ghim đúng (Trái / Hai mép / Phải)', modes: ['left', 'left-right', 'right'] },
];

const ratioStr = (targetW / baseW).toFixed(2).replace('.', ',');
console.log(`Kéo thanh tiêu đề từ ${baseW} px lên ${targetW} px (gấp ${ratioStr} lần, gốc: logo 36 px, ô tìm 246 px, nút đóng 44 px):`);
for (const s of scenarios) {
  const [a, b, c] = layers.map((l, i) => applyConstraint(l, s.modes[i], baseW, targetW));
  const rGap = targetW - (c.x + c.w);
  console.log(`${s.label}: logo x=${a.x} rộng ${a.w} px | ô tìm x=${b.x} rộng ${b.w} px | nút đóng x=${c.x} rộng ${c.w} px, cách mép phải ${rGap} px`);
}
