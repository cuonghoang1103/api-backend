// Tính độ sáng tương đối và tỉ lệ tương phản WCAG 2.1/2.2
// cho các nút vẽ rời trước khi sửa và hệ thống variant sau khi sửa.

function toLinear(channel255) {
  const s = channel255 / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrast(hexA, hexB) {
  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

const viDec = (num, digits) => num.toFixed(digits).replace('.', ',');

const checks = [
  { group: 'Trước', name: 'nút chính vẽ rời',       fg: '#ffffff', bg: '#74b9a0', min: 4.5, h: 30 },
  { group: 'Trước', name: 'nút cảnh báo vẽ rời',    fg: '#ffffff', bg: '#ef6c57', min: 4.5, h: 32 },
  { group: 'Trước', name: 'nút phụ vẽ rời',         fg: '#8a918d', bg: '#f7f6f2', min: 4.5, h: 28 },
  { group: 'Sau',   name: 'chính / nghỉ',           fg: '#ffffff', bg: '#0f6e56', min: 4.5, h: 44 },
  { group: 'Sau',   name: 'chính / rê + đang tải',  fg: '#ffffff', bg: '#0b5845', min: 4.5, h: 44 },
  { group: 'Sau',   name: 'chính / đang nhấn',      fg: '#ffffff', bg: '#084234', min: 4.5, h: 44 },
  { group: 'Sau',   name: 'phụ / nghỉ',             fg: '#1d2320', bg: '#ffffff', min: 4.5, h: 44 },
  { group: 'Sau',   name: 'phụ / rê + đang tải',    fg: '#1d2320', bg: '#eeede6', min: 4.5, h: 44 },
  { group: 'Sau',   name: 'phụ / đang nhấn',        fg: '#1d2320', bg: '#e2e1d8', min: 4.5, h: 44 },
  { group: 'Sau',   name: 'phụ / viền khung',       fg: '#6d7570', bg: '#ffffff', min: 3.0, h: 44 },
  { group: 'Sau',   name: 'cảnh báo / nghỉ',        fg: '#ffffff', bg: '#a33b1f', min: 4.5, h: 44 },
  { group: 'Sau',   name: 'cảnh báo / rê + tải',    fg: '#ffffff', bg: '#852f18', min: 4.5, h: 44 },
  { group: 'Sau',   name: 'cảnh báo / đang nhấn',   fg: '#ffffff', bg: '#692412', min: 4.5, h: 44 },
  { group: 'Sau',   name: 'vòng focus / nền trang', fg: '#0f6e56', bg: '#f7f6f2', min: 3.0, h: 44 },
];

for (const c of checks) {
  const ratio = contrast(c.fg, c.bg);
  const ketQua = ratio >= c.min ? 'đạt' : 'rớt';
  const coNut = c.h >= 44 ? 'đủ' : 'nhỏ';
  const label = `${c.group.padEnd(5)} ${c.name.padEnd(21)}`;
  console.log(`${label} ${viDec(ratio, 2).padStart(5)}:1 (ngưỡng ${viDec(c.min, 1)}) ${ketQua}, ${c.h}px ${coNut}`);
}
