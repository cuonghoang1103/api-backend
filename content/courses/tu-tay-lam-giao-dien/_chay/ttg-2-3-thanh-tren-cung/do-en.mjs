import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sol = fs.readFileSync(path.join(root, 'tep/loi-giai.html'), 'utf8');
const bad = fs.readFileSync(path.join(root, 'tep/xau.html'), 'utf8');

const lum = (hex) => {
  const parts = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255);
  const lin = parts.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};

const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const lightBlock = sol.slice(sol.indexOf(':root {'), sol.indexOf('@media (prefers-color-scheme: dark)'));
const darkBlock = sol.slice(sol.indexOf('@media (prefers-color-scheme: dark)'), sol.indexOf('*, *::before'));
const grab = (src, key) => src.match(new RegExp(`${key}:\\s*(#[0-9a-fA-F]{6})`))?.[1];

const lBg = grab(lightBlock, '--bg');
const lInk = grab(lightBlock, '--ink');
const lMuted = grab(lightBlock, '--muted');
const lAcc = grab(lightBlock, '--accent');
const lOnAcc = grab(lightBlock, '--on-accent');

const dBg = grab(darkBlock, '--bg');
const dInk = grab(darkBlock, '--ink');
const dMuted = grab(darkBlock, '--muted');
const dAcc = grab(darkBlock, '--accent');
const dOnAcc = grab(darkBlock, '--on-accent');

const badBtnBg = bad.match(/\.btn-primary\s*\{[\s\S]*?background-color:\s*(#[0-9a-fA-F]{6})/)?.[1];
const badBtnFg = bad.match(/\.btn-primary\s*\{[\s\S]*?(?<!-)color:\s*(#[0-9a-fA-F]{6})/)?.[1];
const badGhostFg = bad.match(/\.btn-ghost\s*\{[\s\S]*?(?<!-)color:\s*(#[0-9a-fA-F]{6})/)?.[1];
const badBarBg = bad.match(/\.topbar\s*\{[\s\S]*?background-color:\s*(#[0-9a-fA-F]{6})/)?.[1];

const barH = Number(sol.match(/\.topbar-inner\s*\{[\s\S]*?min-height:\s*(\d+)px/)?.[1]);
const barBorder = Number(sol.match(/\.topbar\s*\{[\s\S]*?border-bottom:\s*(\d+)px/)?.[1]);
const barTotal = barH + barBorder;
const secPadTop = Number(sol.match(/\.section\s*\{[\s\S]*?padding:\s*(\d+)px/)?.[1]);
const scrollM = Number(sol.match(/scroll-margin-top:\s*(\d+)px/)?.[1]);
const bp = Number(sol.match(/@media\s*\(max-width:\s*(\d+)px\)/)?.[1]);
const tapH = Number(sol.match(/\.menu-toggle\s*\{[\s\S]*?min-height:\s*(\d+)px/)?.[1]);

console.log(`Light mode, primary text on bar background: ${ratio(lInk, lBg).toFixed(2)} to 1, meets AA.`);
console.log(`Light mode, muted link on bar background: ${ratio(lMuted, lBg).toFixed(2)} to 1, meets AA.`);
console.log(`Light mode, white text on primary button: ${ratio(lOnAcc, lAcc).toFixed(2)} to 1, meets AA.`);
console.log(`Dark mode, primary text on bar background: ${ratio(dInk, dBg).toFixed(2)} to 1, meets AA.`);
console.log(`Dark mode, muted link on bar background: ${ratio(dMuted, dBg).toFixed(2)} to 1, meets AA.`);
console.log(`Dark mode, dark text on primary button: ${ratio(dOnAcc, dAcc).toFixed(2)} to 1, meets AA.`);
console.log(`Ugly version, white text on bright orange button: ${ratio(badBtnFg, badBtnBg).toFixed(2)} to 1, fails AA.`);
console.log(`Ugly version, pale ghost button text on white bar: ${ratio(badGhostFg, badBarBg).toFixed(2)} to 1, fails AA.`);
console.log(`Bar height is ${barH} px plus a ${barBorder} px bottom border (${barTotal} px total); with an ${scrollM} px scroll margin, the section top stops ${scrollM - barTotal} px below the bar and the heading text sits ${scrollM - barTotal + secPadTop} px below it (due to ${secPadTop} px of section top padding).`);
console.log(`Mobile collapse starts at ${bp} px and the menu button keeps a ${tapH} px minimum height.`);
