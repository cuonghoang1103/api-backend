// Đo tỉ lệ tương phản của mọi cặp màu thật trong tep/loi-giai.html và tep/xau.html
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function luminance(hex) {
  const lin = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function blend(fgHex, alpha, bgHex) {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  const mix = fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));
  return '#' + mix.map((v) => v.toString(16).padStart(2, '0')).join('');
}

const vn = (n) => n.toFixed(2).replace('.', ',');
const muc = (r) => (r >= 7 ? 'đạt AAA' : r >= 4.5 ? 'đạt AA' : 'chưa đạt AA');

const scrimBottom = blend('#121715', 0.84, '#efe5cf');
const scrimMid = blend('#121715', 0.66, '#efe5cf');
const weakScrimBottom = blend('#121715', 0.35, '#efe5cf');

const cacCap = [
  ['Chữ chính trên thẻ sáng (#1b211e trên #fdfcf9)', '#1b211e', '#fdfcf9'],
  ['Chữ phụ trên thẻ sáng (#565f5a trên #fdfcf9)', '#565f5a', '#fdfcf9'],
  ['Chữ phụ trong hộp ghi chú sáng (#565f5a trên #f2f0e8)', '#565f5a', '#f2f0e8'],
  ['Chữ chính trên thẻ tối (#e6ece8 trên #1b211f)', '#e6ece8', '#1b211f'],
  ['Chữ phụ trên thẻ tối (#9ca8a2 trên #1b211f)', '#9ca8a2', '#1b211f'],
  ['Chữ phụ trong hộp ghi chú tối (#9ca8a2 trên #252d2a)', '#9ca8a2', '#252d2a'],
  ['Tiêu đề trắng trên ảnh sáng chưa có màn tối (#ffffff trên #efe5cf)', '#ffffff', '#efe5cf'],
  ['Tiêu đề trắng tại mép đáy ảnh có màn tối 84% (#ffffff trên lớp phủ)', '#ffffff', scrimBottom],
  ['Dòng tên phố tại mốc 45% với màn tối 66% (#e3ebe6 trên lớp phủ)', '#e3ebe6', scrimMid],
  ['Tiêu đề trắng tại mép đáy khi hạ màn tối xuống 35% (#ffffff trên lớp phủ)', '#ffffff', weakScrimBottom],
  ['Nút nền sáng (#ffffff trên #0f6b52)', '#ffffff', '#0f6b52'],
  ['Nút nền tối (#0d1f18 trên #68cfa9)', '#0d1f18', '#68cfa9'],
  ['Nút nền tối nếu quên đổi chữ trắng (#ffffff trên #68cfa9)', '#ffffff', '#68cfa9'],
];

for (const [ten, a, b] of cacCap) {
  const r = contrastRatio(a, b);
  console.log(`${ten}: ${vn(r)} lần, ${muc(r)}`);
}
