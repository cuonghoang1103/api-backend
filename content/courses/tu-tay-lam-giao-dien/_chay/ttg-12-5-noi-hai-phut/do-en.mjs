import fs from 'node:fs';

const lg = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const xau = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

const secs = [...lg.matchAll(/data-sec="(\d+)"/g)].map((m) => Number(m[1]));
const totalSec = secs.reduce((a, b) => a + b, 0);
const ratioBar = Math.max(...secs) / Math.min(...secs);

const strip = (s) => s.replace(/<span class="lang-tag">[^<]+<\/span>/g, '').replace(/<[^>]+>/g, '').trim();
const countWords = (arr) => arr.reduce((n, s) => n + s.split(/\s+/).filter(Boolean).length, 0);
const viCues = [...lg.matchAll(/<p class="cue-vi"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => strip(m[1]));
const enCues = [...lg.matchAll(/<p class="cue-en"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => strip(m[1]));
const viWords = countWords(viCues);
const enWords = countWords(enCues);
const viWpm = viWords / (totalSec / 60);
const enWpm = enWords / (totalSec / 60);

const lum = (hex) => {
  const c = hex.replace('#', '').match(/../g).map((x) => {
    const v = parseInt(x, 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const cr = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const cLightChip = cr('#8c3b1f', '#f6e8e1');
const cDarkChip = cr('#e59272', '#34231d');
const cEnLight = cr('#555d58', '#ece9e1');
const cUglyChip = cr('#9c9990', '#ebe8e0');
const uglyCount = (xau.match(/data-loi="/g) ?? []).length;

console.log(`Total four-beat budget: ${totalSec} seconds (${secs.join(' + ')} s), widest-to-narrowest bar ratio is ${ratioBar.toFixed(2)}.`);
console.log(`Model script length: ${viWords} Vietnamese words (${viWpm.toFixed(1)} words per minute) and ${enWords} English words (${enWpm.toFixed(1)} words per minute), leaving room to switch journal pages.`);
console.log(`Journal chip contrast in light mode: ${cLightChip.toFixed(2)} to 1, dark mode: ${cDarkChip.toFixed(2)} to 1 (both above the 4.5 AA threshold).`);
console.log(`English cue strip contrast in light mode: ${cEnLight.toFixed(2)} to 1; the ugly version has ${uglyCount} tagged flaws and drops the journal chip to ${cUglyChip.toFixed(2)} to 1.`);
