// Đo độ tương phản WCAG và vài thông số hình học của ba chất liệu (bản tiếng Việt).
const hexToRgb = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const lum = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const fmt = (n) => n.toFixed(2).replace('.', ',');

const pairs = [
  ['Chữ chính trên giấy nền sáng', '#211d18', '#f8f4eb'],
  ['Chữ phụ trên giấy nền sáng', '#5c5448', '#f8f4eb'],
  ['Chữ chính trên giấy nền tối', '#1e1a15', '#dfd7c8'],
  ['Chữ chính trên nhôm phay nền sáng (vùng tối nhất)', '#181d23', '#bcc3cb'],
  ['Chữ phụ trên nhôm phay nền sáng (vùng tối nhất)', '#404954', '#bcc3cb'],
  ['Chữ chính trên kim loại nền tối (vùng dải sáng)', '#f0f4f8', '#4c5766'],
  ['Chữ phụ trên kim loại nền tối (vùng dải sáng)', '#d5dde6', '#4c5766'],
  ['Lõi chữ neon trên hộp đen mờ', '#fff5ef', '#12141a'],
  ['Chữ mô tả trên hộp đen mờ', '#ece8e4', '#12141a'],
];

for (const [label, fg, bg] of pairs) {
  const r = ratio(fg, bg);
  const muc = r >= 7 ? 'đạt AAA' : r >= 4.5 ? 'đạt AA' : 'chưa đạt AA';
  console.log(`${label}: ${fmt(r)} lần, ${muc}`);
}

const rOut = 16;
const bdr = 1;
const pad = 10;
const rPad = rOut - bdr;
const rIn = rPad - pad;
const diagConcentric = pad;
const diagSame = pad * Math.SQRT2 + (rOut - rPad) * (Math.SQRT2 - 1);
console.log(`Độ sáng tương đối của lõi neon: ${fmt(lum('#fff5ef'))}`);
console.log(`Góc neon đồng tâm (ngoài ${rOut}, viền ${bdr}, đệm ${pad}, trong ${rIn}): khe ở góc chéo là ${fmt(diagConcentric)} px, bằng khe ở cạnh`);
console.log(`Nếu để góc trong bằng góc ngoài (${rOut}): khe ở góc chéo tính từ mép trong của viền phình thành ${fmt(diagSame)} px`);
