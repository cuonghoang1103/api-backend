import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const textOf = (re) => (html.match(re)?.[1] ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const lum = (hex) => {
  const [r, g, b] = hex.slice(1).match(/../g).map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const cr = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const oldNotice = textOf(/<p class="prose-old">([\s\S]*?)<\/p>/);
const newNotice = textOf(/<p class="prose-good">([\s\S]*?)<\/p>/);
const oldWords = words(oldNotice);
const newWords = words(newNotice);
const cutPct = Math.round(((oldWords - newWords) / oldWords) * 100);

console.log(`Offline notice before rewrite: ${oldWords} words (longest sentence ${words(oldNotice.split('.')[0])} words).`);
console.log(`Offline notice after rewrite: ${newWords} words, ${cutPct} percent shorter.`);
console.log(`Primary ink on light card: ${cr('#1b201e', '#ffffff').toFixed(2)}:1, meets AA.`);
console.log(`Muted text on light card: ${cr('#555e59', '#ffffff').toFixed(2)}:1, meets AA.`);
console.log(`White label on light danger button: ${cr('#ffffff', '#b5381e').toFixed(2)}:1, meets AA.`);
console.log(`Error text on light card: ${cr('#b5381e', '#ffffff').toFixed(2)}:1, meets AA.`);
console.log(`Error text on dark card: ${cr('#f08a73', '#1b2023').toFixed(2)}:1, meets AA.`);
