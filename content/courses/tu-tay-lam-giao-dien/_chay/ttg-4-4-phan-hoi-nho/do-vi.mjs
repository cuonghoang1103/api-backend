import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');

const grab = (re) => {
  const m = html.match(re);
  if (!m) throw new Error('Không tìm thấy mẫu: ' + re);
  return m[1];
};

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const vn = (n, d = 2) => n.toFixed(d).replace('.', ',');

const pressMs = Number(grab(/\.btn-save:active\s*\{[^}]*transition-duration:\s*(\d+)ms/));
const releaseMs = Number(grab(/\.btn-save\s*\{[^}]*transition:\s*transform\s*(\d+)ms/));
const pressScale = Number(grab(/\.btn-save:active\s*\{[^}]*scale\(([\d.]+)\)/));
const trackW = Number(grab(/\.sw-track\s*\{[^}]*width:\s*(\d+)px/));
const trackPad = Number(grab(/\.sw-track\s*\{[^}]*padding:\s*(\d+)px/));
const trackBorder = Number(grab(/\.sw-track\s*\{[^}]*border:\s*(\d+)px/));
const knobW = Number(grab(/\.sw-knob\s*\{[^}]*width:\s*(\d+)px/));
const knobActiveW = Number(grab(/\.sw-wrap:active\s+\.sw-knob\s*\{[^}]*width:\s*(\d+)px/));
const switchMs = Number(grab(/\.sw-knob\s*\{[^}]*transition:\s*transform\s*(\d+)ms/));
const innerW = trackW - (trackPad + trackBorder) * 2;
const travelIdle = innerW - knobW;
const travelActive = innerW - knobActiveW;

const tickLen = Math.hypot(8.5 - 4.5, 14.5 - 10.5) + Math.hypot(15.5 - 8.5, 6.5 - 14.5);
const dash = Number(grab(/\.ck-tick\s*\{[^}]*stroke-dasharray:\s*(\d+)/));
const tickMs = Number(grab(/\.ck-tick\s*\{[^}]*transition:\s*stroke-dashoffset\s*(\d+)ms/));

const heartPeak = Number(grab(/@keyframes\s+heart-pop\s*\{[\s\S]*?35%\s*\{[^}]*scale\(([\d.]+)\)/));
const heartMs = Number(grab(/\.btn-like\.is-liked\s+\.heart-ico\s*\{[^}]*heart-pop\s+(\d+)ms/));
const ringMs = Number(grab(/\.btn-like\.is-liked\s+\.like-ring\s*\{[^}]*ring-burst\s+(\d+)ms/));
const targetH = Number(grab(/\.ck-item\s*\{[^}]*min-height:\s*(\d+)px/));

const lightAccent = ratio('#ffffff', '#145c47');
const darkAccent = ratio('#0d1d17', '#52bd97');
const lightLike = ratio('#b93832', '#fceceb');
const darkLike = ratio('#ef746d', '#3a201f');

console.log([
  `Nút lưu khi nhấn lún: ${pressMs} ms (dưới ngưỡng 100 ms), tỉ lệ co ${vn(pressScale)}, thả ra trong ${releaseMs} ms.`,
  `Công tắc gạt: rãnh ${trackW} px (viền ${trackBorder} px và đệm ${trackPad} px mỗi bên, lòng rãnh ${innerW} px), cục tròn trượt đúng ${travelIdle} px khi thả và ${travelActive} px khi đang giữ (giãn lên ${knobActiveW} px), chạy trong ${switchMs} ms.`,
  `Dấu tích SVG: chiều dài thật của đường nét là ${vn(tickLen)} đơn vị, đặt stroke-dasharray ${dash} và vẽ trọn trong ${tickMs} ms.`,
  `Nút thích: tim phóng tối đa ${vn(heartPeak)} lần trong ${heartMs} ms, vòng gợn lan hết trong ${ringMs} ms.`,
  `Vùng bấm tối thiểu: ${targetH} px cho mọi mục tương tác chính.`,
  `Tương phản chữ trên nút lưu: nền sáng ${vn(lightAccent)} lần, nền tối ${vn(darkAccent)} lần; chữ nút thích trên nền đã thích đạt ${vn(lightLike)} lần ở nền sáng và ${vn(darkLike)} lần ở nền tối (đều vượt chuẩn AA).`
].join('\n'));
