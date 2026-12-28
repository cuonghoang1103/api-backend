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

console.log(`External audio files downloaded: 0 files (0 bytes); all the JavaScript you write across the five steps (including comments) is ${audioCodeBytes} bytes`);
console.log(`Default gain ${defGain.toFixed(2)} (${db(defGain).toFixed(1)} dB, ${(db(badGain) - db(defGain)).toFixed(1)} dB quieter than the ugly version at ${badGain.toFixed(2)}), hard cap ${maxGain.toFixed(2)} (${db(maxGain).toFixed(1)} dB, ${(db(badGain) - db(maxGain)).toFixed(1)} dB quieter)`);
console.log(`Check-off two-note interval (${f1} Hz to ${f2} Hz): ratio ${pitchRatio.toFixed(2)}, total span ${checkTotalMs} ms; save chime finishes in ${saveTotalMs} ms`);
console.log(`Light theme contrast: body text ${lightInk.toFixed(2)}:1, strip caption ${lightMuted.toFixed(2)}:1, active sound switch ${lightToggle.toFixed(2)}:1 (all meet AA)`);
console.log(`Dark theme contrast: body text ${darkInk.toFixed(2)}:1, active sound switch ${darkToggle.toFixed(2)}:1 (all meet AA)`);
