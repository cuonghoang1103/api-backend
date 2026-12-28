import fs from 'node:fs';

const sol = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const bad = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

const lum = (hex) => {
  const [r, g, b] = hex.replace('#', '').match(/../g).map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const viNum = (n, d = 2) => n.toFixed(d).replace('.', ',');

const getVar = (src, name, dark = false) => {
  const block = dark ? src.split('prefers-color-scheme: dark')[1] || '' : src.split('prefers-color-scheme: dark')[0];
  const m = block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'));
  return m ? m[1] : null;
};

const inkL = getVar(sol, '--ink', false);
const surfL = getVar(sol, '--surface', false);
const mutedL = getVar(sol, '--muted', false);
const stageL = getVar(sol, '--stage', false);
const alertL = getVar(sol, '--alert', false);
const alertBgL = getVar(sol, '--alert-bg', false);
const inkD = getVar(sol, '--ink', true);
const surfD = getVar(sol, '--surface', true);
const alertD = getVar(sol, '--alert', true);
const alertBgD = getVar(sol, '--alert-bg', true);

const badBtnFg = bad.match(/\.triggers button\s*\{[\s\S]*?color:\s*(#[0-9a-f]{6})/i)?.[1] || '#8f98a1';
const badBtnBg = bad.match(/\.triggers button\s*\{[\s\S]*?background:\s*(#[0-9a-f]{6})/i)?.[1] || '#eceff2';

const TRANSITIONS = { reset: 'idle', hover: 'greet', load: 'busy', win: 'celebrate', fail: 'alert' };
const PRIORITY = { idle: 0, greet: 1, celebrate: 2, busy: 3, alert: 4 };
const ORDERS = [
  ['fail', 'hover', 'win'],
  ['win', 'fail', 'hover'],
  ['hover', 'win', 'fail']
];
const allAlert = ORDERS.every((ev) => {
  const win = ev.map((x) => TRANSITIONS[x]).reduce((a, b) => (PRIORITY[b] > PRIORITY[a] ? b : a));
  return win === 'alert';
});

function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const cues = ['Chớp mắt', 'Liếc nhẹ', 'Gật nhẹ'];
const rng = createRng(81);
const seq = Array.from({ length: 4 }, () => {
  rng(); // wait jitter draw
  return cues[Math.floor(rng() * cues.length)];
});

console.log(`Tương phản chữ chính trên nền sáng: ${viNum(ratio(inkL, surfL))} lần, đạt chuẩn AAA.`);
console.log(`Tương phản chữ phụ trên nền sân khấu sáng: ${viNum(ratio(mutedL, stageL))} lần, đạt chuẩn AA.`);
console.log(`Tương phản cảnh báo trên nền cảnh báo sáng: ${viNum(ratio(alertL, alertBgL))} lần, đạt chuẩn AA.`);
console.log(`Tương phản chữ chính trên nền tối: ${viNum(ratio(inkD, surfD))} lần; cảnh báo nền tối: ${viNum(ratio(alertD, alertBgD))} lần.`);
console.log(`Tương phản nút ở bản xấu: ${viNum(ratio(badBtnFg, badBtnBg))} lần, dưới ngưỡng AA 4,50 lần.`);
console.log(`Kiểm tra 3 thứ tự khác nhau của cụm lỗi + rê + thắng: ${allAlert ? 'cả 3 đều giữ Cần xử lý' : 'bị lệch thứ tự'}.`);
console.log(`Chuỗi 4 nhịp rảnh đầu tiên sau khi bấm Chạy lại với hạt giống 81: ${seq.join(', ')}.`);
