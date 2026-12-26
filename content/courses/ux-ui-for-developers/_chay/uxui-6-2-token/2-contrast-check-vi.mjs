// chay/2-contrast-check-vi.mjs — Đo tương phản WCAG 1.4.3 của màu thô 1 tầng
// và so số chỗ phải sửa trên bảng CSS giả định 12 quy tắc (mã hex cứng với token 3 tầng).

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(hex1, hex2) {
  const l1 = luminance(hex1);
  const l2 = luminance(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const soVi = (n) => n.toFixed(2).replace('.', ',');

const pairs = [
  ['Liên kết 1 tầng (xanh nền tối)', '#2563eb', '#0f172a'],
  ['Liên kết 3 tầng (xanh nền tối)', '#93c5fd', '#0f172a'],
  ['Liên kết 1 tầng (teal nền tối)', '#0f766e', '#0f172a'],
  ['Liên kết 3 tầng (teal nền tối)', '#5eead4', '#0f172a'],
  ['Nút chính 1 tầng (hổ phách)   ', '#ffffff', '#f59e0b'],
  ['Nút chính 3 tầng (hổ phách)   ', '#020617', '#f59e0b'],
];

console.log('Kiểm tra tương phản (ngưỡng WCAG 1.4.3 AA: từ 4,50:1)');
for (const [label, fg, bg] of pairs) {
  const r = contrast(fg, bg);
  const verdict = r >= 4.5 ? 'đạt chuẩn AA' : 'chưa đạt AA';
  console.log(`${label}  ${fg} trên ${bg}: ${soVi(r).padStart(5)}:1 (${verdict})`);
}

const rules = [
  { name: 'btn-primary', prop: 'background', role: 'actionPrimary', color: 'blue-600' },
  { name: 'btn-primary-hover', prop: 'background', role: 'actionPrimaryHover', color: 'blue-700' },
  { name: 'nav-link-active', prop: 'color', role: 'actionPrimary', color: 'blue-600' },
  { name: 'inline-link', prop: 'color', role: 'actionPrimary', color: 'blue-600' },
  { name: 'tab-indicator', prop: 'border-color', role: 'actionPrimary', color: 'blue-600' },
  { name: 'input-focus', prop: 'outline-color', role: 'actionPrimary', color: 'blue-600' },
  { name: 'checkbox-checked', prop: 'background', role: 'actionPrimary', color: 'blue-600' },
  { name: 'progress-bar', prop: 'background', role: 'actionPrimary', color: 'blue-600' },
  { name: 'badge-info', prop: 'color', role: 'infoAccent', color: 'blue-600' },
  { name: 'chart-series-1', prop: 'stroke', role: 'dataSeries1', color: 'blue-600' },
  { name: 'card-surface', prop: 'background', role: 'bgSurface', color: 'neutral-0' },
  { name: 'card-text', prop: 'color', role: 'textPrimary', color: 'neutral-900' },
];

const brandRules = rules.filter((r) => r.role.startsWith('action'));
const nonBrandBlueTraps = rules.filter((r) => !r.role.startsWith('action') && r.color.startsWith('blue-'));
const brandSemanticTokens = new Set(brandRules.map((r) => r.role)).size;
const darkSemanticTokens = new Set(rules.map((r) => r.role)).size;
const buttonBgRules = rules.filter((r) => r.name === 'btn-primary').length;

console.log('');
console.log('So sánh trên bảng CSS giả định 12 quy tắc (mã hex cứng với token 3 tầng)');
console.log(`Đổi màu thương hiệu sang teal : hex cứng sửa ${brandRules.length} quy tắc (${nonBrandBlueTraps.length} bẫy ngoài thương hiệu) | 3 tầng sửa ${brandSemanticTokens} token ngữ nghĩa`);
console.log(`Thêm chế độ nền tối           : hex cứng nhân đôi ${rules.length} quy tắc | 3 tầng thêm 1 khối giao diện (${darkSemanticTokens} token)`);
console.log(`Đổi riêng nền nút chính       : hex cứng sửa ${buttonBgRules} quy tắc | 3 tầng sửa 1 token component`);
