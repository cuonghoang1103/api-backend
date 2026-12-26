// Tính tỉ lệ tương phản WCAG 2.2 cho thẻ nháp làm vội và thẻ đã sửa theo thang màu Tailwind.
// Công thức độ sáng tương đối và tỉ lệ tương phản lấy từ chuẩn W3C WCAG 2.2.

function kenhSrgb(hexByte) {
  const c = parseInt(hexByte, 16) / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function doSangTuongDoi(hex) {
  const h = hex.replace('#', '');
  const r = kenhSrgb(h.slice(0, 2));
  const g = kenhSrgb(h.slice(2, 4));
  const b = kenhSrgb(h.slice(4, 6));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function tiLeTuongPhan(mauTruoc, mauNen) {
  const l1 = doSangTuongDoi(mauTruoc);
  const l2 = doSangTuongDoi(mauNen);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function soViet(n, chuSo) {
  return n.toFixed(chuSo).replace('.', ',');
}

const cacCapMau = [
  { nhan: 'Trước khi sửa | chữ phụ (#94a3b8 trên #ffffff)', truoc: '#94a3b8', nen: '#ffffff', san: 4.5 },
  { nhan: 'Trước khi sửa | chữ nút (#ffffff trên #60a5fa)', truoc: '#ffffff', nen: '#60a5fa', san: 4.5 },
  { nhan: 'Trước khi sửa | viền ô nhập (#cbd5e1 trên #ffffff)', truoc: '#cbd5e1', nen: '#ffffff', san: 3.0 },
  { nhan: 'Sau khi sửa   | chữ phụ (#475569 trên #ffffff)', truoc: '#475569', nen: '#ffffff', san: 4.5 },
  { nhan: 'Sau khi sửa   | chữ nút (#ffffff trên #1d4ed8)', truoc: '#ffffff', nen: '#1d4ed8', san: 4.5 },
  { nhan: 'Sau khi sửa   | viền ô nhập (#64748b trên #ffffff)', truoc: '#64748b', nen: '#ffffff', san: 3.0 },
];

for (const c of cacCapMau) {
  const tiLe = tiLeTuongPhan(c.truoc, c.nen);
  const ketLuan = tiLe >= c.san ? 'đạt' : 'trượt';
  console.log(`${c.nhan}: ${soViet(tiLe, 2)}:1 (cần ${soViet(c.san, 1)}:1, ${ketLuan})`);
}
