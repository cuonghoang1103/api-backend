import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const good = fs.readFileSync(path.join(root, 'tep/loi-giai.html'), 'utf8');
const bad = fs.readFileSync(path.join(root, 'tep/xau.html'), 'utf8');

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const f = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const viNum = (n, d = 1) => n.toFixed(d).replace('.', ',');

const maxGain = Number(good.match(/MAX_GAIN\s*=\s*([0-9.]+)/)?.[1] ?? 0.08);
const ratioMatch = good.match(/volume\s*=\s*MAX_GAIN\s*\*\s*([0-9.]+)/);
const defGain = ratioMatch ? maxGain * Number(ratioMatch[1]) : Number(good.match(/volume\s*=\s*([0-9.]+)/)?.[1] ?? 0.06);
const badGain = Number(bad.match(/gain\.gain\.setValueAtTime\(([0-9.]+)/)?.[1] ?? 0.45);
const db = (g) => 20 * Math.log10(g);

const step1Idx = good.indexOf('/* Step 1: Lazy-create');
const audioCodeBytes = Buffer.byteLength(good.slice(step1Idx, good.lastIndexOf('</script>')), 'utf8');

const f1 = 520;
const f2 = 660;
const pitchRatio = f2 / f1;
const checkTotalMs = Math.round((0.055 + 0.11) * 1000);
const saveTotalMs = Math.round((0.12 + 0.12) * 1000);

const lightInk = ratio('#1b2420', '#ffffff');
const lightMuted = ratio('#525e58', '#efeee7');
const lightToggle = ratio('#0f6e56', '#e2f1ea');
const darkInk = ratio('#eaf0ed', '#192022');
const darkToggle = ratio('#6fd0ae', '#17382f');

console.log(`Tệp âm thanh ngoài cần tải: 0 tệp (0 byte); toàn bộ JavaScript bạn viết qua năm bước (kể cả chú thích) nặng ${audioCodeBytes} byte`);
console.log(`Mức âm lượng mặc định ${viNum(defGain, 2)} (${viNum(db(defGain), 1)} dB, nhỏ hơn bản xấu ${viNum(badGain, 2)} tới ${viNum(db(badGain) - db(defGain), 1)} dB), trần tối đa ${viNum(maxGain, 2)} (${viNum(db(maxGain), 1)} dB, nhỏ hơn bản xấu ${viNum(db(badGain) - db(maxGain), 1)} dB)`);
console.log(`Quãng hai nốt khi tích xong (${f1} Hz lên ${f2} Hz): tỉ lệ ${viNum(pitchRatio, 2)} lần, tổng thời gian ${checkTotalMs} ms; lưu nháp kết thúc sau ${saveTotalMs} ms`);
console.log(`Tương phản nền sáng: chữ chính ${viNum(lightInk, 2)} lần, chữ phụ trên dải phản hồi ${viNum(lightMuted, 2)} lần, nút bật tiếng ${viNum(lightToggle, 2)} lần (đều đạt AA)`);
console.log(`Tương phản nền tối: chữ chính ${viNum(darkInk, 2)} lần, nút bật tiếng ${viNum(darkToggle, 2)} lần (đều đạt AA)`);
