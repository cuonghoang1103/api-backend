// chay/2-phan-loai-va-doi-chieu-vi.mjs — Đối chiếu tương phản trước/sau và tổng hợp phân loại (bản tiếng Việt)
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function relLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(fg, bg) {
  const l1 = relLuminance(fg);
  const l2 = relLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function soVi(n, d = 2) {
  return n.toFixed(d).replace('.', ',');
}

const checks = [
  ['Trước sửa | chữ phụ #8a9490 trên #ffffff', '#8a9490', '#ffffff', 4.5],
  ['Sau sửa   | chữ phụ #55605b trên #ffffff', '#55605b', '#ffffff', 4.5],
  ['Trước sửa | viền ô nhập #b5beb9 trên #ffffff', '#b5beb9', '#ffffff', 3.0],
  ['Sau sửa   | viền ô nhập #6d7772 trên #ffffff', '#6d7772', '#ffffff', 3.0],
  ['Sau sửa   | vòng focus #0f6e56 trên #ffffff', '#0f6e56', '#ffffff', 3.0],
];

console.log('Đối chiếu tỉ lệ tương phản (WCAG 2.2 AA):');
for (const [label, fg, bg, min] of checks) {
  const r = contrast(fg, bg);
  const status = r >= min ? 'đạt' : 'chưa đạt';
  console.log(`${label}: ${soVi(r, 2)}:1 (tối thiểu ${soVi(min, 1)}:1), ${status}`);
}

console.log('');
console.log('Tổng hợp phân loại (12 lỗi; đối chiếu axe WCAG 2.2 trên trình duyệt và Lighthouse):');
const findings = [
  { id: 'A11Y-01', sev: 'Blocker',  via: 'manual', wcag: '2.1.1 A' },
  { id: 'A11Y-02', sev: 'Blocker',  via: 'manual', wcag: '2.4.3 A' },
  { id: 'A11Y-03', sev: 'Blocker',  via: 'auto',   wcag: '4.1.2 A' },
  { id: 'A11Y-04', sev: 'Serious',  via: 'auto',   wcag: '1.3.1 A' },
  { id: 'A11Y-05', sev: 'Serious',  via: 'manual', wcag: '2.4.7 AA' },
  { id: 'A11Y-06', sev: 'Serious',  via: 'manual', wcag: '1.4.1 A' },
  { id: 'A11Y-07', sev: 'Serious',  via: 'auto',   wcag: '1.4.3 AA' },
  { id: 'A11Y-08', sev: 'Serious',  via: 'manual', wcag: '1.4.10 AA' },
  { id: 'A11Y-09', sev: 'Moderate', via: 'auto',   wcag: '1.1.1 A' },
  { id: 'A11Y-10', sev: 'Moderate', via: 'auto',   wcag: '2.5.8 AA' },
  { id: 'A11Y-11', sev: 'Moderate', via: 'auto',   wcag: '2.4.3 A' },
  { id: 'A11Y-12', sev: 'Minor',    via: 'manual', wcag: '1.1.1 A' },
];

for (const sev of ['Blocker', 'Serious', 'Moderate', 'Minor']) {
  const rows = findings.filter((f) => f.sev === sev);
  const autoN = rows.filter((f) => f.via === 'auto').length;
  const manN = rows.filter((f) => f.via === 'manual').length;
  console.log(`${sev.padEnd(9)} tổng ${rows.length} (máy bắt ${autoN}, thủ công ${manN})`);
}

const manualBlockersAndSerious = findings.filter(
  (f) => f.via === 'manual' && (f.sev === 'Blocker' || f.sev === 'Serious')
).length;
console.log(`Nếu chỉ sửa lỗi máy quét báo, vẫn còn ${manualBlockersAndSerious} lỗi Blocker và Serious lọt ra sản phẩm.`);
