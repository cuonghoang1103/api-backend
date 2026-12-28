// Ước tính trần bộ nhớ VRAM của lớp hợp thành (ảnh RGBA chưa nén, 4 byte mỗi điểm ảnh vật lý)
// và ước tính số thẻ nằm dưới khung nhìn 900 px ở đầu danh sách dọc.
const BYTES_PER_PIXEL = 4;

const vramCases = [
  { label: 'Một nút biểu tượng (48×48, DPR 2x)', w: 48, h: 48, dpr: 2, count: 1 },
  { label: 'Một thẻ nội dung (320×420, DPR 2x)', w: 320, h: 420, dpr: 2, count: 1 },
  { label: 'Một thanh bên di động (390×844, DPR 3x)', w: 390, h: 844, dpr: 3, count: 1 },
  { label: '200 thẻ gắn will-change cố định (320×420, DPR 2x)', w: 320, h: 420, dpr: 2, count: 200 },
  { label: '200 thẻ gắn will-change cố định (320×420, DPR 3x)', w: 320, h: 420, dpr: 3, count: 200 },
];

function formatMemVi(bytes) {
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1).replace('.', ',') + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2).replace('.', ',') + ' MB';
}

for (const c of vramCases) {
  const physW = c.w * c.dpr;
  const physH = c.h * c.dpr;
  const bytes = physW * physH * BYTES_PER_PIXEL * c.count;
  console.log(`${c.label}: ảnh ${physW}×${physH} px, trần khoảng ${formatMemVi(bytes)}.`);
}

const viewportHeight = 900;
const cardHeight = 260;
const gap = 16;
const pitch = cardHeight + gap;

for (const total of [20, 100, 500]) {
  const visible = Math.min(total, Math.ceil((viewportHeight + gap) / pitch));
  const offscreen = total - visible;
  const pct = ((offscreen / total) * 100).toFixed(1).replace('.', ',');
  console.log(`Danh sách ${total} thẻ (cao 260 px, cách 16 px): ${visible} thẻ trong màn, ${offscreen} thẻ nằm dưới khung nhìn (${pct}%).`);
}
