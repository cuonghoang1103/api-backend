// Tính tỉ lệ tương phản WCAG 2.1/2.2 và kiểm vùng bấm
// cho ba phiên bản nút "Lưu thay đổi" trên nền trang trắng (#ffffff).

function srgbChannel(hexByte) {
  const c = hexByte / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = srgbChannel((n >> 16) & 255);
  const g = srgbChannel((n >> 8) & 255);
  const b = srgbChannel(n & 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(hexA, hexB) {
  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function fmtVi(n) {
  return n.toFixed(2).replace('.', ',');
}

const pageBg = '#ffffff';
const controls = [
  {
    name: '1. Chữ trần <div>',
    text: '#767676',
    fill: '#ffffff',
    border: '#ffffff',
    w: 78,
    h: 20,
    focusable: false,
  },
  {
    name: '2. Nút <button> viền mờ',
    text: '#4a5568',
    fill: '#ffffff',
    border: '#d8dee6',
    w: 112,
    h: 32,
    focusable: true,
  },
  {
    name: '3. Nút <button> nền đặc',
    text: '#ffffff',
    fill: '#0f6e56',
    border: '#0f6e56',
    w: 136,
    h: 44,
    focusable: true,
  },
];

for (const c of controls) {
  const textRatio = contrast(c.text, c.fill);
  const boundaryRatio = contrast(c.border, pageBg);
  const textNote = textRatio >= 4.5 ? 'đạt 4,5:1' : 'dưới 4,5:1';
  const boundaryNote = boundaryRatio >= 3.0 ? 'từ 3:1' : 'dưới 3:1';
  const wcag24 = c.w >= 24 && c.h >= 24 ? 'đạt 24 px' : 'dưới 24 px';
  const touch44 = c.w >= 44 && c.h >= 44 ? 'đạt 44 px' : 'dưới 44 px';
  const kb = c.focusable ? 'có' : 'không';
  console.log(
    `${c.name.padEnd(23)} | chữ ${fmtVi(textRatio)}:1 (${textNote}) | viền/nền ${fmtVi(boundaryRatio)}:1 (${boundaryNote}) | ${c.w}×${c.h} px (${wcag24}, ${touch44}) | Tab: ${kb}`
  );
}
