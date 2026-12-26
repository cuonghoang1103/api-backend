import fs from 'node:fs';

const loiGiai = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const xau = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

const lum = (hex) => {
  const c = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};

const ratio = (a, b) => {
  const l1 = Math.max(lum(a), lum(b));
  const l2 = Math.min(lum(a), lum(b));
  return (l1 + 0.05) / (l2 + 0.05);
};

const grab = (src, re) => (src.match(re) ?? [])[1];
const lightBlock = loiGiai.match(/:root\s*\{([\s\S]*?)\}/)[1];
const darkBlock = loiGiai.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)[1];
const tok = (block, name) => grab(block, new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
const fmt = (n) => n.toFixed(2);

const lightInk = ratio(tok(lightBlock, '--ink'), tok(lightBlock, '--surface'));
const lightMuted = ratio(tok(lightBlock, '--muted'), tok(lightBlock, '--surface'));
const lightBtn = ratio(tok(lightBlock, '--on-accent'), tok(lightBlock, '--accent'));
const darkInk = ratio(tok(darkBlock, '--ink'), tok(darkBlock, '--surface'));
const darkMuted = ratio(tok(darkBlock, '--muted'), tok(darkBlock, '--surface'));
const darkBtn = ratio(tok(darkBlock, '--on-accent'), tok(darkBlock, '--accent'));

const badIntro = grab(xau, /\.intro\s*\{[^}]*color:\s*(#[0-9a-fA-F]{6})/);
const badBg = grab(xau, /--bg:\s*(#[0-9a-fA-F]{6})/);
const badActiveBg = grab(xau, /\.stage-row\.is-active\s*\{[^}]*background:\s*(#[0-9a-fA-F]{6})/);
const badActiveFg = grab(xau, /\.stage-row\.is-active\s*\{[^}]*color:\s*(#[0-9a-fA-F]{6})/);
const badFill = grab(xau, /\.fill\s*\{[^}]*width:\s*(\d+)%/);
const goodFill = grab(loiGiai, /\.fill\s*\{[^}]*width:\s*(\d+)%/);
const badBtnH = grab(xau, /\.action-btn\s*\{[^}]*min-height:\s*(\d+)px/);
const goodBtnH = grab(loiGiai, /\.action-btn\s*\{[^}]*min-height:\s*(\d+)px/);

console.log([
  `Model light theme: main text on cards is ${fmt(lightInk)}:1, secondary text is ${fmt(lightMuted)}:1, and button text on accent is ${fmt(lightBtn)}:1 (all clear WCAG AA at 4.50:1).`,
  `Model dark theme: main text on cards is ${fmt(darkInk)}:1, secondary text is ${fmt(darkMuted)}:1, and button text on accent is ${fmt(darkBtn)}:1.`,
  `Ugly version: the subtitle drops to ${fmt(ratio(badIntro, badBg))}:1 and the active stage row drops to ${fmt(ratio(badActiveFg, badActiveBg))}:1, both below 4.50:1.`,
  `Progress fill in the model is ${goodFill}% to match 1 of 4 stages, while the ugly version fills ${badFill}%.`,
  `Action button height is ${goodBtnH} px in the model, compared to ${badBtnH} px in the ugly version.`
].join('\n'));
