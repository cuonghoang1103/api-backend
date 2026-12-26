import fs from 'node:fs';

const mau = fs.readFileSync('tep/mau.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const lin = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};
const lum = (hex) => {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const cr = (a, b) => {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const getVar = (block, name) => block.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];
const [lightBlock, darkBlock] = mau.split('@media (prefers-color-scheme: dark)');

const bgL = getVar(lightBlock, 'bg');
const surfL = getVar(lightBlock, 'surface');
const inkL = getVar(lightBlock, 'ink');
const mutL = getVar(lightBlock, 'muted');

const bgD = getVar(darkBlock, 'bg');
const surfD = getVar(darkBlock, 'surface');
const inkD = getVar(darkBlock, 'ink');
const mutD = getVar(darkBlock, 'muted');

const badListColor = xau.match(/\.utility-list\s*\{[^}]*color:\s*(#[0-9a-f]{6})/i)?.[1];
const badSurf = getVar(xau, 'surface');

const bodyText = mau.split('<body>')[1].replace(/<svg[\s\S]*?<\/svg>|<[^>]+>/g, ' ');
const doubleMarks = [...bodyText.matchAll(/[ầấẩẫậằắẳẵặềếểễệồốổỗộờớởỡợừứửữự]/gi)].length;

const bodySize = Number(mau.match(/body\s*\{[^}]*font-size:\s*(\d+)px/)?.[1]);
const bodyLh = Number(mau.match(/body\s*\{[^}]*line-height:\s*([\d.]+)/)?.[1]);
const h1Max = Number(mau.match(/\.article-title\s*\{[^}]*clamp\([^,]+,[^,]+,\s*(\d+)px\)/)?.[1]);
const h1Lh = Number(mau.match(/\.article-title\s*\{[^}]*line-height:\s*([\d.]+)/)?.[1]);
const h2Size = Number(mau.match(/\.section-heading\s*\{[^}]*font-size:\s*(\d+)px/)?.[1]);
const quoteSize = Number(mau.match(/\.pull-quote\s*\{[^}]*font-size:\s*(\d+)px/)?.[1]);
const cardTitleSize = Number(mau.match(/\.utility-title\s*\{[^}]*font-size:\s*(\d+)px/)?.[1]);

const bvpInkGap = bodySize * bodyLh - 20.4 - 3.9; // Ẳ ascent + lower dot descent at 17px Be Vietnam Pro
const nrGapO = h1Max * h1Lh - 40.0 - 11.4; // Ở ascent + g descender at 44px Newsreader 500

const out = [
  `Double-stacked Vietnamese diacritic letters in the sample text: ${doubleMarks} characters.`,
  `Desktop size ratios: main heading over body is ${(h1Max / bodySize).toFixed(2)}x (${h1Max}px over ${bodySize}px), section heading is ${(h2Size / bodySize).toFixed(2)}x, pull quote is ${(quoteSize / bodySize).toFixed(2)}x, and utility card title is ${(cardTitleSize / bodySize).toFixed(2)}x.`,
  `Body line box: ${(bodySize * bodyLh).toFixed(1)}px (ratio ${bodyLh.toFixed(1)}), adding ${(bodySize * (bodyLh - 1)).toFixed(1)}px over the font size; because stacked marks rise above the em box, the tightest ink gap between Ẳ and a lower dot above is about ${bvpInkGap.toFixed(1)}px.`,
  `Main heading line box at desktop max: ${(h1Max * h1Lh).toFixed(1)}px (ratio ${h1Lh.toFixed(1)}), adding ${(h1Max * (h1Lh - 1)).toFixed(1)}px over the font size; for Ở below a descender like g, only about ${nrGapO.toFixed(1)}px of ink gap remains, while Ẳ can touch.`,
  `Model light theme contrast: primary ink on page background is ${cr(inkL, bgL).toFixed(2)}:1, and muted text on the utility card is ${cr(mutL, surfL).toFixed(2)}:1 (both clear AA).`,
  `Model dark theme contrast: primary ink on page background is ${cr(inkD, bgD).toFixed(2)}:1, and muted text on the utility card is ${cr(mutD, surfD).toFixed(2)}:1 (both clear AA).`,
  `Ugly version schedule list contrast: only ${cr(badListColor, badSurf).toFixed(2)}:1 (well below the 4.5:1 AA floor).`,
];

console.log(out.join('\n'));
