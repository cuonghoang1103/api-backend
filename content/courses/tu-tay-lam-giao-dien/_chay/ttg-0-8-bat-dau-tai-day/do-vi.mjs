// chay/do-vi.mjs — Tính độ tương phản WCAG 2.1 và hình học bo góc đồng tâm cho mẫu
const srgb = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};

const lum = (hex) => {
  const n = hex.replace('#', '');
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
};

const contrast = (a, b) => {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const fmt = (n) => n.toFixed(2).replace('.', ',');
const fmt1 = (n) => n.toFixed(1).replace('.', ',');

// Concentric corner diagonal gap inside border: p*sqrt(2) + (r - (R - b))*(sqrt(2) - 1)
const diagGap = (R, b, p, r) => p * Math.SQRT2 + (r - (R - b)) * (Math.SQRT2 - 1);

const lines = [
  `Nền sáng: chữ chính (#1a201d) trên nền trang (#f6f5f0) đạt ${fmt(contrast('#1a201d', '#f6f5f0'))} lần, vượt chuẩn AA và AAA.`,
  `Nền sáng: chữ phụ (#525c56) trên thẻ trắng (#ffffff) đạt ${fmt(contrast('#525c56', '#ffffff'))} lần, đạt chuẩn AA.`,
  `Nền sáng: chữ trắng (#ffffff) trên nút nhấn (#0f6b54) đạt ${fmt(contrast('#ffffff', '#0f6b54'))} lần, đạt chuẩn AA.`,
  `Nền tối: chữ chính (#e9edea) trên nền trang (#131719) đạt ${fmt(contrast('#e9edea', '#131719'))} lần, vượt chuẩn AA và AAA.`,
  `Nền tối: chữ phụ (#9faaa4) trên mặt thẻ (#1b2124) đạt ${fmt(contrast('#9faaa4', '#1b2124'))} lần, đạt chuẩn AA.`,
  `Nền tối: chữ đậm (#0e1f19) trên nút nhấn (#5ec9a5) đạt ${fmt(contrast('#0e1f19', '#5ec9a5'))} lần, vượt chuẩn AA và AAA.`,
  `Bản xấu: chữ chân trang (#b5bbb7) trên nền trắng (#ffffff) chỉ còn ${fmt(contrast('#b5bbb7', '#ffffff'))} lần, không đạt chuẩn đọc.`,
  `Góc khung hình mẫu (ngoài 16 px, viền 1 px, đệm 8 px, trong 7 px): khe ở góc chéo là ${fmt1(diagGap(16, 1, 8, 7))} px, đều như cạnh thẳng.`,
  `Góc khung bản xấu (ngoài 16 px, viền 1 px, đệm 8 px, trong 16 px): khe ở góc chéo phình thành ${fmt1(diagGap(16, 1, 8, 16))} px.`,
];

console.log(lines.join('\n'));
