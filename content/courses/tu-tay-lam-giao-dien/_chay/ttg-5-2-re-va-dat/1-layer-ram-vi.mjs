// Tính ước tính trần bộ nhớ VRAM của lớp hợp thành (ảnh RGBA chưa nén, 4 byte mỗi điểm ảnh).
const BYTES_PER_PIXEL = 4;

const cases = [
  { label: 'Nút biểu tượng (48×48, DPR 2x, 1 lớp)', w: 48, h: 48, dpr: 2, count: 1 },
  { label: 'Thẻ sản phẩm (320×420, DPR 2x, 1 lớp)', w: 320, h: 420, dpr: 2, count: 1 },
  { label: 'Ngăn kéo di động (390×844, DPR 3x, 1 lớp)', w: 390, h: 844, dpr: 3, count: 1 },
  { label: 'Lớp phủ màn hình (1440×900, DPR 2x, 1 lớp)', w: 1440, h: 900, dpr: 2, count: 1 },
  { label: '200 thẻ gắn will-change cố định (DPR 2x)', w: 320, h: 420, dpr: 2, count: 200 },
  { label: '200 thẻ gắn will-change cố định (DPR 3x)', w: 320, h: 420, dpr: 3, count: 200 },
];

function formatBytesVi(bytes) {
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1).replace('.', ',').padStart(6) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2).replace('.', ',').padStart(6) + ' MB';
}

for (const c of cases) {
  const physW = c.w * c.dpr;
  const physH = c.h * c.dpr;
  const bytes = physW * physH * BYTES_PER_PIXEL * c.count;
  const pxText = `${physW}×${physH}`.padStart(9);
  console.log(`${c.label.padEnd(44)} ${pxText} px | ${formatBytesVi(bytes)}`);
}
