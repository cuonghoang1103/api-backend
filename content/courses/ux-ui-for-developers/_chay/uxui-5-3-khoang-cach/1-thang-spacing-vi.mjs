// Bậc nhảy của thang 4/8 và số điểm ảnh vật lý ở độ phóng 1,25x và 1,5x
const scale = [4, 8, 12, 16, 24, 32, 48, 64];
const adhoc = [5, 10, 13, 15];
const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, '').replace('.', ','));

console.log('Thang 4/8   Bậc TW   Bước nhảy   Ở 1,25x   Ở 1,5x   Nguyên px');
for (let i = 0; i < scale.length; i++) {
  const px = scale[i];
  const jump = i === 0 ? 'gốc' : `+${Math.round(((px - scale[i - 1]) / scale[i - 1]) * 100)}%`;
  const a = px * 1.25;
  const b = px * 1.5;
  console.log(`${String(px).padStart(7)}px   -${String(px / 4).padEnd(7)} ${jump.padEnd(11)} ${fmt(a).padStart(5)}px   ${fmt(b).padStart(4)}px   có`);
}
console.log('Chọn bừa    Bước nhảy   Ở 1,25x    Ở 1,5x   Nguyên px');
for (let i = 0; i < adhoc.length; i++) {
  const px = adhoc[i];
  const jump = i === 0 ? '-' : `+${Math.round(((px - adhoc[i - 1]) / adhoc[i - 1]) * 100)}%`;
  const a = px * 1.25;
  const b = px * 1.5;
  console.log(`${String(px).padStart(6)}px    ${jump.padEnd(11)} ${fmt(a).padStart(6)}px   ${fmt(b).padStart(5)}px   không`);
}
