// Đo trực tiếp thang khoảng cách và độ tương phản của năm trang mẫu trong tep/mau.html
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/mau.html', import.meta.url), 'utf8');

const lin = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (hex) => {
  const n = hex.replace('#', '');
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const ratio = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const fmt = (x) => x.toFixed(2).replace('.', ',');

const sectionBlock = (marker, nextMarker) => {
  const start = html.indexOf(marker);
  const end = nextMarker ? html.indexOf(nextMarker, start) : html.indexOf('</style>', start);
  return html.slice(start, end);
};

const spacingOf = (css) => {
  const vals = [...css.matchAll(/(?:gap|padding(?:-[a-z]+)?|margin(?:-[a-z]+)?)\s*:\s*([^;]+);/g)]
    .flatMap((m) => [...m[1].matchAll(/(\d+)px/g)].map((x) => Number(x[1])))
    .filter((n) => n > 0);
  return [...new Set(vals)].sort((a, b) => a - b);
};

const sites = [
  { name: 'Trang 1 (Nhật báo Sông Hồng)', start: 'SITE 1:', end: 'SITE 2:', base: 8, fg: '#8c2f1b', bg: '#faf7f2' },
  { name: 'Trang 2 (Tiệm rang Đồi Chè)', start: 'SITE 2:', end: 'SITE 3:', base: 6, fg: '#fffdf9', bg: '#6f4222' },
  { name: 'Trang 3 (Trạm lệnh Nhịp)', start: 'SITE 3:', end: 'SITE 4:', base: 4, fg: '#ffffff', bg: '#1c5787' },
  { name: 'Trang 4 (Minh Khôi)', start: 'SITE 4:', end: 'SITE 5:', base: 8, fg: '#1b5e4b', bg: '#f9f9f6' },
  { name: 'Trang 5 (Tiệm gốm Sông Cầu)', start: 'SITE 5:', end: null, base: 4, fg: '#ffffff', bg: '#9a4622' },
];

for (const s of sites) {
  const vals = spacingOf(sectionBlock(s.start, s.end));
  const off = vals.filter((n) => n % s.base !== 0);
  const status = off.length === 0
    ? `đủ ${vals.length} trên ${vals.length} mức chia hết cho ${s.base} px`
    : `lệch thang ${s.base} px ở ${off.length} mức (${off.join(' px và ')} px)`;
  console.log(`${s.name}: khoảng cách ${vals.join(', ')} px, ${status}; tương phản màu nhấn ${fmt(ratio(s.fg, s.bg))} lần`);
}
