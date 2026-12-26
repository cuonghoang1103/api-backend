// chay/1-kiem-token-vi.mjs — Cổng kiểm tương phản token trước khi phát hành (WCAG 2.2 AA)
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = relLum(a);
  const l2 = relLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const vn = (n, d) => n.toFixed(d).replace('.', ',');

const checks = [
  { group: 'Trước khi sửa (màu viết cứng trên nền tối #1c2225)', name: 'text-gray-500 trên #1c2225', fg: '#6b7280', bg: '#1c2225', min: 4.5 },
  { group: 'Trước khi sửa (màu viết cứng trên nền tối #1c2225)', name: 'viền ô nhập #374151', fg: '#374151', bg: '#1c2225', min: 3.0 },
  { group: 'Trước khi sửa (màu viết cứng trên nền tối #1c2225)', name: 'chữ nút #ffffff trên #16a34a', fg: '#ffffff', bg: '#16a34a', min: 4.5 },
  { group: 'Sau khi sửa (token ngữ nghĩa, nền sáng #ffffff và tối #1c2225)', name: '--ink-muted sáng trên #ffffff', fg: '#525b56', bg: '#ffffff', min: 4.5 },
  { group: 'Sau khi sửa (token ngữ nghĩa, nền sáng #ffffff và tối #1c2225)', name: '--ink-muted tối trên #1c2225', fg: '#a8b3ad', bg: '#1c2225', min: 4.5 },
  { group: 'Sau khi sửa (token ngữ nghĩa, nền sáng #ffffff và tối #1c2225)', name: '--border (ô nhập) nền sáng', fg: '#7a8580', bg: '#ffffff', min: 3.0 },
  { group: 'Sau khi sửa (token ngữ nghĩa, nền sáng #ffffff và tối #1c2225)', name: '--border (ô nhập) nền tối', fg: '#6b797e', bg: '#1c2225', min: 3.0 },
  { group: 'Sau khi sửa (token ngữ nghĩa, nền sáng #ffffff và tối #1c2225)', name: '--accent-fg #ffffff trên #0f6e56', fg: '#ffffff', bg: '#0f6e56', min: 4.5 },
  { group: 'Sau khi sửa (token ngữ nghĩa, nền sáng #ffffff và tối #1c2225)', name: '--accent-fg #14181a trên #6fd0ae', fg: '#14181a', bg: '#6fd0ae', min: 4.5 },
];

console.log('Cổng kiểm token trước khi phát hành (WCAG 2.2 AA: chữ >= 4,5:1, viền ô nhập và trạng thái >= 3,0:1)');
let lastGroup = '';
for (const c of checks) {
  if (c.group !== lastGroup) {
    console.log(c.group + ':');
    lastGroup = c.group;
  }
  const r = contrast(c.fg, c.bg);
  const ok = r >= c.min ? 'Đạt' : `Trượt (dưới ${vn(c.min, 1)}:1)`;
  console.log(`  ${c.name.padEnd(33)} ${vn(r, 2).padStart(5)}:1  ${ok}`);
}
