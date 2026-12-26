// Simulates Figma horizontal Constraints when a 390px top bar resizes to 768px.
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
  { label: 'Default (all Left)    ', modes: ['left', 'left', 'left'] },
  { label: 'Scale trap (all Scale)', modes: ['scale', 'scale', 'scale'] },
  { label: 'Proper (L / L+R / R)  ', modes: ['left', 'left-right', 'right'] },
];

const ratioStr = (targetW / baseW).toFixed(2);
console.log(`Resize top bar from ${baseW} px to ${targetW} px (${ratioStr}x, base: logo 36 px, input 246 px, close 44 px):`);
for (const s of scenarios) {
  const [a, b, c] = layers.map((l, i) => applyConstraint(l, s.modes[i], baseW, targetW));
  const rGap = targetW - (c.x + c.w);
  console.log(`${s.label}: logo x=${a.x} w=${a.w} px | input x=${b.x} w=${b.w} px | close x=${c.x} w=${c.w} px, right gap ${rGap} px`);
}
