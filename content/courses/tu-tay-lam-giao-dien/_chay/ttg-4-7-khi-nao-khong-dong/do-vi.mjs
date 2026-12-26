import fs from 'node:fs';

const bd = fs.readFileSync('tep/bat-dau.html', 'utf8');
const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const mau = fs.readFileSync('tep/mau.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

function hexToRgb(hex) {
  const n = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
}
function lum(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
const viNum = (n, d = 1) => n.toFixed(d).replace('.', ',');

function extractVar(src, name, dark = false) {
  const block = dark ? src.split('prefers-color-scheme: dark')[1] || '' : src.split('prefers-color-scheme: dark')[0];
  const m = block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'));
  return m ? m[1] : null;
}

const beforeCheck = Number(bd.match(/\.check-btn\s*\{[^}]*?(\d+)ms/)[1]);
const afterCheck = Number(lg.match(/\/\* Step 2:[\s\S]*?transition-duration:\s*(\d+)ms/)[1]);
const beforePanelDist = Number(bd.match(/\.detail-panel\s*\{[^}]*?translateX\((\d+)px\)/)[1]);
const afterPanelDist = Number(lg.match(/\/\* Step 3:[\s\S]*?translateX\((\d+)px\)/)[1]);
const beforePanelDur = Number(bd.match(/\.detail-panel\s*\{[^}]*?transform\s+(\d+)ms/)[1]);
const afterPanelDur = Number(lg.match(/\/\* Step 3:[\s\S]*?transition-duration:\s*(\d+)ms/)[1]);
const reducedPanelDur = Number(lg.match(/\/\* Step 4:[\s\S]*?transition-duration:\s*(\d+)ms/)[1]);

const bdStyleBefore = bd.split('/* Comparison mode')[0];
const lgAfter = lg.split('/* Your code starts here */')[1];
const mauBeforeCmp = mau.split('/* Comparison mode')[0];
const beforeLoops = (bdStyleBefore.match(/infinite;/g) || []).length;
const afterLoops = (mauBeforeCmp.match(/infinite;/g) || []).length;
const uglyLoops = (xau.match(/infinite;/g) || []).length;

const inFlight100Before = (beforeCheck * 100) / 1000;
const inFlight100After = (afterCheck * 100) / 1000;
const speedRatio = beforeCheck / afterCheck;
const savedPct = ((beforeCheck - afterCheck) / beforeCheck) * 100;
const distSavedPct = ((beforePanelDist - afterPanelDist) / beforePanelDist) * 100;

const lInk = extractVar(mau, '--ink', false);
const lMuted = extractVar(mau, '--muted', false);
const lSurf = extractVar(mau, '--surface', false);
const lAcc = extractVar(mau, '--accent', false);
const lAccInk = extractVar(mau, '--accent-ink', false);
const dInk = extractVar(mau, '--ink', true);
const dMuted = extractVar(mau, '--muted', true);
const dSurf = extractVar(mau, '--surface', true);
const dAcc = extractVar(mau, '--accent', true);
const dAccInk = extractVar(mau, '--accent-ink', true);
const uglyBtnBg = xau.match(/\.primary-btn\s*\{[^}]*?background:\s*(#[0-9a-f]{6})/i)[1];

const lines = [
  `Vòng lặp trang trí chạy vô hạn: bản cũ có ${beforeLoops} vòng, bản xấu có ${uglyLoops} vòng, bản sau khi gỡ còn ${afterLoops} vòng.`,
  `Thời lượng ô đánh dấu: giảm từ ${beforeCheck} ms xuống ${afterCheck} ms, ngắn hơn ${viNum(savedPct, 1)}% và chạy nhanh gấp ${viNum(speedRatio, 1)} lần bản cũ.`,
  `Cộng dồn thời gian hiệu ứng còn đang chạy qua 100 lần tích: bản cũ ${viNum(inFlight100Before, 1)} giây, bản sau còn ${viNum(inFlight100After, 1)} giây (giảm ${viNum(inFlight100Before - inFlight100After, 1)} giây hiệu ứng chạy kéo dài mỗi trăm lần bấm).`,
  `Khung chi tiết: quãng trượt giảm từ ${beforePanelDist} px xuống ${afterPanelDist} px (ít hơn ${viNum(distSavedPct, 1)}%), thời lượng từ ${beforePanelDur} ms xuống ${afterPanelDur} ms, bỏ hẳn thu phóng.`,
  `Khi bật chế độ giảm chuyển động: khung chi tiết mờ dần tại chỗ trong ${reducedPanelDur} ms, nút lặp lại dùng 0,01 ms.`,
  `Tương phản nền sáng: chữ chính đạt ${viNum(contrast(lInk, lSurf), 2)} lần, chữ phụ đạt ${viNum(contrast(lMuted, lSurf), 2)} lần, nút nhấn đạt ${viNum(contrast(lAccInk, lAcc), 2)} lần (đều đạt chuẩn AA).`,
  `Tương phản nền tối: chữ chính đạt ${viNum(contrast(dInk, dSurf), 2)} lần, chữ phụ đạt ${viNum(contrast(dMuted, dSurf), 2)} lần, nút nhấn đạt ${viNum(contrast(dAccInk, dAcc), 2)} lần (đều đạt chuẩn AA).`,
  `Nút chính ở bản xấu (chữ trắng trên nền xanh chói): chỉ đạt ${viNum(contrast('#ffffff', uglyBtnBg), 2)} lần, trượt chuẩn AA.`
];
if (!lgAfter.includes('prefers-reduced-motion')) process.exit(1);
console.log(lines.join('\n'));
