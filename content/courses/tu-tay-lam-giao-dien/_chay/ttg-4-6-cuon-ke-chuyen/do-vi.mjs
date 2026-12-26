import fs from 'node:fs';

const sol = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const bad = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const vn = (x, d = 2) => x.toFixed(d).replace('.', ',');

const lightInk = contrast('#1c2220', '#ffffff');
const lightMuted = contrast('#525b56', '#ffffff');
const lightAccent = contrast('#b3421c', '#ffffff');
const darkMuted = contrast('#a2aba6', '#1b2124');
const badMuted = contrast('#9ca3af', '#ffffff');

const durSol = Number(sol.match(/\/\* Step 2[\s\S]*?\.beat\s*\{[^}]*opacity\s+(\d+)ms/)?.[1] ?? 0);
const durBad = Number(bad.match(/\.beat\s*\{[^}]*opacity\s+(\d+)ms/)?.[1] ?? 0);

const sunDepth = (deg) => (148 + 100 / Math.tan((deg * Math.PI) / 180) - 196) / 40;
const d0730 = sunDepth(28);
const d1000 = sunDepth(52);
const d1230 = -sunDepth(82); // outside glass on veranda
const arcLen = 166 * (124 * Math.PI / 180);

console.log(`Chữ chính trên nền thẻ sáng: tương phản ${vn(lightInk)} lần, chữ phụ: ${vn(lightMuted)} lần, màu nhấn: ${vn(lightAccent)} lần (đều đạt chuẩn AA).`);
console.log(`Chữ phụ ở nền tối: tương phản ${vn(darkMuted)} lần; còn bản xấu chỉ đạt ${vn(badMuted)} lần trên nền trắng.`);
console.log(`Thời lượng hiện dần của bản mẫu: ${durSol} mili giây; bản xấu kéo dài ${durBad} mili giây (gấp ${vn(durBad / durSol, 1)} lần).`);
console.log(`Chiều dài cung đường mặt trời (bán kính 166 px, góc quét 124 độ): ${vn(arcLen, 1)} px.`);
console.log(`Vệt nắng dưới mái hiên 1,2 mét: lúc 07:30 vào sâu ${vn(d0730)} mét, lúc 10:00 thu còn ${vn(d1000)} mét, lúc 12:30 dừng ngoài thềm cách cửa kính ${vn(d1230)} mét.`);
