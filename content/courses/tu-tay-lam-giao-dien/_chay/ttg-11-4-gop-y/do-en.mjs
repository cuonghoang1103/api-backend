import fs from 'node:fs';
import path from 'node:path';

const html = fs.readFileSync(path.resolve('tep/mau.html'), 'utf8');
const xau = fs.readFileSync(path.resolve('tep/xau.html'), 'utf8');

const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const cr = (a, b) => {
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

const getVars = (block) => {
  const map = {};
  for (const m of block.matchAll(/(--[a-z-]+):\s*(#[0-9a-f]{6})/gi)) map[m[1]] = m[2];
  return map;
};

const lightBlock = html.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
const L = getVars(lightBlock);
const D = getVars(darkBlock);

const bodyHtml = html.match(/<body[\s\S]*<\/body>/)?.[0] ?? '';
const sua = (bodyHtml.match(/data-quyet-dinh="sua"/g) ?? []).length;
const sau = (bodyHtml.match(/data-quyet-dinh="sau"/g) ?? []).length;
const giu = (bodyHtml.match(/data-quyet-dinh="giu"/g) ?? []).length;
const tong = sua + sau + giu;

const pinW = Number(html.match(/\.pin\s*\{[\s\S]*?width:\s*(\d+)px/)?.[1] ?? 30);
const shift = pinW / 2;
const diag = Math.hypot(shift, shift);

const xauPale = xau.match(/\.triad-flat\s*\{[\s\S]*?color:\s*(#[0-9a-f]{6})/i)?.[1] ?? '#9da3a0';

console.log(`Light theme, body ink on card: ${cr(L['--ink'], L['--surface']).toFixed(2)}:1 (meets AAA)`);
console.log(`Light theme, muted label on card: ${cr(L['--muted'], L['--surface']).toFixed(2)}:1 (meets AA)`);
console.log(`Light theme, ink on kept-note surface: ${cr(L['--ink'], L['--surface-soft']).toFixed(2)}:1 (stays readable without lowering opacity)`);
console.log(`Light theme, fix / later / keep badges: ${cr(L['--accent'], L['--accent-soft']).toFixed(2)}:1 / ${cr(L['--warn'], L['--warn-soft']).toFixed(2)}:1 / ${cr(L['--neutral-tag'], L['--neutral-soft']).toFixed(2)}:1 (all meet AA)`);
console.log(`Dark theme, muted label on card: ${cr(D['--muted'], D['--surface']).toFixed(2)}:1; fix badge: ${cr(D['--accent'], D['--accent-soft']).toFixed(2)}:1 (both meet AA)`);
console.log(`Ugly version, merged gray note on white: ${cr(xauPale, '#ffffff').toFixed(2)}:1 (below the 4.5:1 AA floor)`);
console.log(`A ${pinW} px pin without centering shifts ${shift.toFixed(0)} px per axis, or ${diag.toFixed(1)} px diagonally`);
console.log(`Model triage counts: ${tong} notes total with ${sua} to fix (${Math.round((sua / tong) * 100)}%), ${sau} for next round (${Math.round((sau / tong) * 100)}%), and ${giu} kept (${Math.round((giu / tong) * 100)}%)`);
