// 4/8 spacing scale jumps and physical pixels at 1.25x and 1.5x DPR
const scale = [4, 8, 12, 16, 24, 32, 48, 64];
const adhoc = [5, 10, 13, 15];
const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, ''));

console.log('4/8 px  TW   Jump   @1.25x  @1.5x  Whole px');
for (let i = 0; i < scale.length; i++) {
  const px = scale[i];
  const jump = i === 0 ? 'base' : `+${Math.round(((px - scale[i - 1]) / scale[i - 1]) * 100)}%`;
  const a = px * 1.25;
  const b = px * 1.5;
  console.log(`${String(px).padStart(4)}px  -${String(px / 4).padEnd(3)} ${jump.padEnd(6)} ${fmt(a).padStart(5)}px ${fmt(b).padStart(5)}px  yes`);
}
console.log('Ad-hoc  Jump   @1.25x   @1.5x  Whole px');
for (let i = 0; i < adhoc.length; i++) {
  const px = adhoc[i];
  const jump = i === 0 ? '-' : `+${Math.round(((px - adhoc[i - 1]) / adhoc[i - 1]) * 100)}%`;
  const a = px * 1.25;
  const b = px * 1.5;
  console.log(`${String(px).padStart(4)}px  ${jump.padEnd(6)} ${fmt(a).padStart(6)}px ${fmt(b).padStart(5)}px  no`);
}
