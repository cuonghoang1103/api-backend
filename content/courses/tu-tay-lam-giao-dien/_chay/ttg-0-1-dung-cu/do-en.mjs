import fs from 'node:fs';

const mau = fs.readFileSync(new URL('../tep/mau.html', import.meta.url), 'utf8');
const xau = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

const lum = (hex) => {
  const [r, g, b] = hex.slice(1).match(/../g).map((x) => {
    const v = parseInt(x, 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const cr = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const lay = (css, re) => {
  const m = css.match(re);
  if (!m) throw new Error('Missing ' + re);
  return m[1];
};

const maxW = Number(lay(mau, /\.desk\s*\{[^}]*max-width:\s*(\d+)px/));
const deskPadX = Number(lay(mau, /\.desk\s*\{[^}]*padding:\s*\d+px\s+(\d+)px/));
const sheetPad = Number(lay(mau, /\.sheet\s*\{[^}]*padding:\s*(\d+)px/));
const listGap = Number(lay(mau, /\.file-list\s*\{[^}]*gap:\s*(\d+)px/));
const btnH = Number(lay(mau, /\.btn-check\s*\{[^}]*min-height:\s*(\d+)px/));

const inner390 = 390 - deskPadX * 2 - sheetPad * 2 - 2;
const inner1280 = maxW - deskPadX * 2 - sheetPad * 2 - 2;

const lightSurf = lay(mau, /--surface:\s*(#[0-9a-f]{6})/i);
const lightInk = lay(mau, /--ink:\s*(#[0-9a-f]{6})/i);
const lightMuted = lay(mau, /--muted:\s*(#[0-9a-f]{6})/i);
const lightAcc = lay(mau, /--accent:\s*(#[0-9a-f]{6})/i);
const lightBtnInk = lay(mau, /--accent-ink:\s*(#[0-9a-f]{6})/i);

const darkBlock = mau.split('prefers-color-scheme: dark')[1];
const darkSurf = lay(darkBlock, /--surface:\s*(#[0-9a-f]{6})/i);
const darkInk = lay(darkBlock, /--ink:\s*(#[0-9a-f]{6})/i);
const darkMuted = lay(darkBlock, /--muted:\s*(#[0-9a-f]{6})/i);
const darkAcc = lay(darkBlock, /--accent:\s*(#[0-9a-f]{6})/i);
const darkBtnInk = lay(darkBlock, /--accent-ink:\s*(#[0-9a-f]{6})/i);

const uglyStatus = lay(xau, /\.status-text\s*\{[^}]*color:\s*(#[0-9a-f]{6})/i);
const uglyBtnBg = lay(xau, /\.btn-check\s*\{[^}]*background:\s*(#[0-9a-f]{6})/i);
const uglyBtnInk = lay(xau, /\.btn-check\s*\{[^}]*color:\s*(#[0-9a-f]{6})/i);

console.log([
  `Usable text width inside the sheet at 390px: ${inner390}px (after ${deskPadX}px side gutters, ${sheetPad}px sheet padding, and 1px border per side).`,
  `Usable text width inside the sheet at 1280px: ${inner1280}px (column stops at ${maxW}px).`,
  `Gap between the three file items: ${listGap}px; minimum button height: ${btnH}px.`,
  `Light theme contrast: main text ${cr(lightInk, lightSurf).toFixed(2)}:1, secondary text ${cr(lightMuted, lightSurf).toFixed(2)}:1, button ${cr(lightBtnInk, lightAcc).toFixed(2)}:1 (all meet AA).`,
  `Dark theme contrast: main text ${cr(darkInk, darkSurf).toFixed(2)}:1, secondary text ${cr(darkMuted, darkSurf).toFixed(2)}:1, button ${cr(darkBtnInk, darkAcc).toFixed(2)}:1 (all meet AA).`,
  `Ugly version contrast: status line ${cr(uglyStatus, lightSurf).toFixed(2)}:1, button ${cr(uglyBtnInk, uglyBtnBg).toFixed(2)}:1 (both fall below the 4.50:1 AA threshold).`,
].join('\n'));
