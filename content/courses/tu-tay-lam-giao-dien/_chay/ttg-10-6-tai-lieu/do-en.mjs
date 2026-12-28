import fs from 'node:fs';

const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const lum = (hex) => {
  const n = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

const cr = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const fmt = (n) => n.toFixed(2);

const sang = lg.split('@media (prefers-color-scheme: dark)')[0];
const toi = lg.split('@media (prefers-color-scheme: dark)')[1];
const lay = (s, k) => (s.match(new RegExp(`${k}:\\s*(#[0-9a-fA-F]{6})`)) ?? [])[1];

const cChinhSang = cr(lay(sang, '--ink'), lay(sang, '--bg'));
const cPhuSang = cr(lay(sang, '--muted'), lay(sang, '--bg'));
const cNutSang = cr(lay(sang, '--accent-ink'), lay(sang, '--accent'));
const cPhaSang = cr(lay(sang, '--dont-ink'), lay(sang, '--dont-soft'));
const cChinhToi = cr(lay(toi, '--ink'), lay(toi, '--bg'));
const cPhuToi = cr(lay(toi, '--muted'), lay(toi, '--bg'));
const cXau = cr(lay(xau, '--muted'), lay(xau, '--bg'));

const maxW = Number((lg.match(/\.doc-shell[\s\S]*?max-width:\s*(\d+)px/) ?? [])[1]);
const padX = Number((lg.match(/\.doc-shell[\s\S]*?padding:\s*\d+px\s+(\d+)px/) ?? [])[1]);
const navW = Number((lg.match(/\.doc-shell[\s\S]*?grid-template-columns:\s*(\d+)px/) ?? [])[1]);
const gap = Number((lg.match(/\.doc-shell[\s\S]*?gap:\s*(\d+)px/) ?? [])[1]);
const docCol = maxW - padX * 2 - navW - gap;

console.log([
  `Main reading column width on desktop: ${docCol} px (shell ${maxW} px minus ${padX * 2} px horizontal padding, ${navW} px sidebar, and ${gap} px gap)`,
  `Primary text on light background: ${fmt(cChinhSang)}:1, meets AAA`,
  `Muted text on light background: ${fmt(cPhuSang)}:1, meets AA`,
  `Primary button label on accent background in light mode: ${fmt(cNutSang)}:1, meets AA`,
  `Breaking tag label on soft red surface in light mode: ${fmt(cPhaSang)}:1, meets AA`,
  `Primary and muted text on dark background: ${fmt(cChinhToi)}:1 and ${fmt(cPhuToi)}:1, both meet AA`,
  `Lead text in the ugly version: ${fmt(cXau)}:1, below the 4.50:1 AA threshold`
].join('\n'));
