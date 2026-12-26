// Tính độ tương phản WCAG 2.1 và hình học bo góc cho bài ttg-2-2-the-khoa-hoc (bản tiếng Việt)
function srgbToLin(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const n = hex.replace('#', '');
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return 0.2126 * srgbToLin(r) + 0.7152 * srgbToLin(g) + 0.0722 * srgbToLin(b);
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const vn = (n, d = 2) => n.toFixed(d).replace('.', ',');

const pairs = [
  ['Tiêu đề nền sáng (#1a1f1c trên #ffffff)', '#1a1f1c', '#ffffff'],
  ['Mô tả nền sáng (#555e58 trên #ffffff)', '#555e58', '#ffffff'],
  ['Chữ phụ nền sáng (#646e68 trên #ffffff)', '#646e68', '#ffffff'],
  ['Nhãn chương nền sáng (#0d634d trên #e6f2ec)', '#0d634d', '#e6f2ec'],
  ['Tiêu đề nền tối (#eef1ef trên #1b2123)', '#eef1ef', '#1b2123'],
  ['Chữ phụ nền tối (#8f9a94 trên #1b2123)', '#8f9a94', '#1b2123'],
  ['Nhãn chương nền tối (#7ad9b7 trên #1a352d)', '#7ad9b7', '#1a352d'],
  ['Chữ phụ bản xấu (#adb3af trên #ffffff)', '#adb3af', '#ffffff'],
];

for (const [label, fg, bg] of pairs) {
  const r = contrast(fg, bg);
  const ket = r >= 4.5 ? 'đạt chuẩn AA' : 'trượt chuẩn AA';
  console.log(`${label}: ${vn(r, 2)} lần, ${ket}`);
}

const rOut = 16;
const pad = 8;
const diagGap = (rIn) => pad * Math.SQRT2 + (rIn - rOut) * (Math.SQRT2 - 1);
const containerInner = 1088 - 24 * 2;
const cardW = (containerInner - 24 * 2) / 3;
const coverW = cardW - pad * 2;
const coverH = (coverW * 9) / 16;

console.log(`Khe góc chéo khi bo trong 8px (đồng tâm): ${vn(diagGap(8), 1)} px, bằng đúng đệm cạnh ${pad} px`);
console.log(`Khe góc chéo khi bo trong 16px (bằng bo ngoài): phình ra ${vn(diagGap(16), 1)} px`);
console.log(`Khe góc chéo khi bo trong 0px (góc vuông): bị bóp còn ${vn(diagGap(0), 1)} px`);
console.log(`Ảnh bìa 16:9 trên thẻ rộng ${vn(cardW, 1)} px: ${vn(coverW, 1)} x ${vn(coverH, 1)} px (tỉ lệ ${vn(coverW / coverH, 2)})`);
