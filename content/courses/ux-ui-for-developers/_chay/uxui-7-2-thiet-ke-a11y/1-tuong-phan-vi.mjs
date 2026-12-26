// Tính độ sáng tương đối và tỉ lệ tương phản chuẩn WCAG 2.1/2.2 cho các cặp màu UI thực tế.
function linear(channel) {
  const s = channel / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = linear((n >> 16) & 255);
  const g = linear((n >> 8) & 255);
  const b = linear(n & 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const pairs = [
  { name: 'Chữ gợi ý  #9ca3af trên #ffffff', fg: '#9ca3af', bg: '#ffffff', rule: 'text', min: 4.5 },
  { name: 'Chữ phụ    #6b7280 trên #ffffff', fg: '#6b7280', bg: '#ffffff', rule: 'text', min: 4.5 },
  { name: 'Chữ lỗi    #ef4444 trên #ffffff', fg: '#ef4444', bg: '#ffffff', rule: 'text', min: 4.5 },
  { name: 'Chữ lỗi    #b91c1c trên #ffffff', fg: '#b91c1c', bg: '#ffffff', rule: 'text', min: 4.5 },
  { name: 'Viền ô     #d1d5db trên #ffffff', fg: '#d1d5db', bg: '#ffffff', rule: 'ui',   min: 3.0 },
  { name: 'Viền ô     #858b90 trên #ffffff', fg: '#858b90', bg: '#ffffff', rule: 'ui',   min: 3.0 },
  { name: 'Vòng focus #1d4ed8 trên #ffffff', fg: '#1d4ed8', bg: '#ffffff', rule: 'ui',   min: 3.0 },
  { name: 'Vòng focus #1d4ed8 trên #14181a', fg: '#1d4ed8', bg: '#14181a', rule: 'ui',   min: 3.0 },
  { name: 'Vòng focus #60a5fa trên #14181a', fg: '#60a5fa', bg: '#14181a', rule: 'ui',   min: 3.0 },
];

for (const p of pairs) {
  const ratio = contrast(p.fg, p.bg);
  const ok = ratio >= p.min;
  const ratioVi = ratio.toFixed(2).replace('.', ',').padStart(5);
  const req = p.rule === 'text'
    ? 'chuẩn chữ 1.4.3 AA (từ 4,5:1)'
    : 'chuẩn đồ họa 1.4.11 AA (từ 3,0:1)';
  console.log(`${p.name} : ${ratioVi}:1 | ${ok ? 'đạt' : 'trượt'} ${req}`);
}
