// Tính độ chói tương đối và tỉ lệ tương phản theo WCAG 2.1/2.2
// cho bảng 5 sắc xám thuần so với hai lỗi tương phản thấp thường gặp.

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function linearize(channel) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(linearize);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

function soVi(val, digits) {
  return val.toFixed(digits).replace('.', ',');
}

const checks = [
  { role: 'Chữ chính và nút chính (#1a1a1a trên #ffffff)', fg: '#1a1a1a', bg: '#ffffff', min: 4.5, rule: 'WCAG 1.4.3 AA chữ' },
  { role: 'Chữ chính trên khối xám (#1a1a1a trên #f2f2f2)', fg: '#1a1a1a', bg: '#f2f2f2', min: 4.5, rule: 'WCAG 1.4.3 AA chữ' },
  { role: 'Chữ phụ (#595959 trên #ffffff)', fg: '#595959', bg: '#ffffff', min: 4.5, rule: 'WCAG 1.4.3 AA chữ' },
  { role: 'Chữ phụ trên khối xám (#595959 trên #f2f2f2)', fg: '#595959', bg: '#f2f2f2', min: 4.5, rule: 'WCAG 1.4.3 AA chữ' },
  { role: 'Viền ô nhập (#767676 trên #ffffff)', fg: '#767676', bg: '#ffffff', min: 3.0, rule: 'WCAG 1.4.11 AA UI' },
  { role: 'Chữ chú thích quá nhạt (#9a9a9a trên #f2f2f2)', fg: '#9a9a9a', bg: '#f2f2f2', min: 4.5, rule: 'WCAG 1.4.3 AA chữ' },
  { role: 'Viền ô nhập quá nhạt (#cccccc trên #ffffff)', fg: '#cccccc', bg: '#ffffff', min: 3.0, rule: 'WCAG 1.4.11 AA UI' },
];

for (const c of checks) {
  const r = contrast(c.fg, c.bg);
  const status = (r >= c.min ? 'Đạt' : 'Chưa đạt').padEnd(8);
  console.log(`${status}  ${soVi(r, 2).padStart(5)}:1  (tối thiểu ${soVi(c.min, 1)}:1, ${c.rule})  ${c.role}`);
}
