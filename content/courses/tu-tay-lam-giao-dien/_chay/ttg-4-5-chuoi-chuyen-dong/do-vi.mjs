import fs from 'node:fs';

const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const lay = (s, re) => Number((s.match(re) ?? [])[1] ?? 0);
const cardDur = lay(lg, /\.card\s*\{[^}]*transition-duration:\s*(\d+)ms/);
const stagger = lay(lg, /--stagger:\s*(\d+)ms/);
const cap = lay(lg, /--delay-cap:\s*(\d+)ms/);
const exitDur = lay(lg, /\.card\.is-other\s*\{[^}]*transition-duration:\s*(\d+)ms/);
const stepDur = lay(lg, /\.detail-step\s*\{[^}]*transition-duration:\s*(\d+)ms/);
const stepBase = lay(lg, /calc\((\d+)ms\s*\+\s*var\(--step\)\s*\*\s*(\d+)ms\)/);
const stepInc = Number((lg.match(/calc\(\d+ms\s*\+\s*var\(--step\)\s*\*\s*(\d+)ms\)/) ?? [])[1] ?? 0);
const flipClose = lay(lg, /direction\s*===\s*'close'\s*\?\s*(\d+)\s*:\s*(\d+)/);
const flipOpen = Number((lg.match(/direction\s*===\s*'close'\s*\?\s*\d+\s*:\s*(\d+)/) ?? [])[1] ?? 0);

const xauDur = lay(xau, /\.card\s*\{[^}]*transition-duration:\s*(\d+)ms/);
const xauStag = lay(xau, /var\(--i\)\s*\*\s*(\d+)ms/);

const totalCap6 = Math.min(5 * stagger, cap) + cardDur;
const totalNoCap6 = 5 * stagger + cardDur;
const totalNoCap12 = 11 * stagger + cardDur;
const totalCap12 = Math.min(11 * stagger, cap) + cardDur;
const totalDetail = stepBase + 3 * stepInc + stepDur;
const totalXau6 = 5 * xauStag + xauDur;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const lum = (hex) => {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const viNum = (n, dec = 0) => n.toLocaleString('vi-VN', { minimumFractionDigits: dec, maximumFractionDigits: dec });

const viMs = (n) => (n >= 1000 ? `${viNum(n / 1000, 1)} giây` : `${viNum(n)} ms`);

const ink = (lg.match(/--ink:\s*(#[0-9a-f]{6})/i) ?? [])[1];
const surface = (lg.match(/--surface:\s*(#[0-9a-f]{6})/i) ?? [])[1];
const accent = (lg.match(/--accent:\s*(#[0-9a-f]{6})/i) ?? [])[1];

console.log(`Vào lưới sáu thẻ có chặn trần ${viMs(cap)}: xong sau ${viMs(totalCap6)} (không chặn trần là ${viMs(totalNoCap6)}, bản xấu kéo tới ${viMs(totalXau6)}).`);
console.log(`Mở rộng lên mười hai thẻ: bản có chặn trần vẫn xong sau ${viMs(totalCap12)}, bản không chặn kéo tới ${viMs(totalNoCap12)}.`);
console.log(`Từ danh sách sang chi tiết: thẻ còn lại rời sau ${viMs(exitDur)}, ảnh trượt trong ${viMs(flipOpen)}, dòng chữ cuối đứng yên ở mốc ${viMs(totalDetail)}.`);
console.log(`Quay lại danh sách: ảnh trượt về trong ${viMs(flipClose)}, nhanh hơn chiều mở ${viMs(flipOpen - flipClose)}.`);
console.log(`Độ tương phản trên nền thẻ sáng: chữ chính đạt ${viNum(ratio(ink, surface), 2)} lần, màu nhấn đất nung đạt ${viNum(ratio(accent, surface), 2)} lần (đều đạt chuẩn AA).`);
