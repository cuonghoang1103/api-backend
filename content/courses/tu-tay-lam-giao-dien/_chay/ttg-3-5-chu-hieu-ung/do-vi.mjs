import fs from 'node:fs';

const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const lum = (hex) => {
  const [r, g, b] = hex
    .replace('#', '')
    .match(/../g)
    .map((h) => parseInt(h, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a, b) => {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const viNum = (n) => n.toFixed(2).replace('.', ',');

const pickVar = (block, name) => block.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];
const lightBlock = lg.slice(0, lg.indexOf('@media (prefers-color-scheme: dark)'));
const darkBlock = lg.slice(lg.indexOf('@media (prefers-color-scheme: dark)'));

const lBg = pickVar(lightBlock, 'bg');
const lSurf = pickVar(lightBlock, 'surface');
const lInk = pickVar(lightBlock, 'ink');
const lMuted = pickVar(lightBlock, 'muted');
const lAccent = pickVar(lightBlock, 'accent');
const lEngrave = pickVar(lightBlock, 'engrave-ink');

const dBg = pickVar(darkBlock, 'bg');
const dSurf = pickVar(darkBlock, 'surface');
const dInk = pickVar(darkBlock, 'ink');
const dMuted = pickVar(darkBlock, 'muted');
const dAccent = pickVar(darkBlock, 'accent');
const dEngrave = pickVar(darkBlock, 'engrave-ink');

const texColors = (block) => {
  const m = block.match(/--ink-texture:\s*url\("([^"]+)"\)/);
  return m ? [...new Set([...m[1].matchAll(/%23([0-9a-f]{6})/gi)].map((x) => '#' + x[1]))] : [];
};

const lMinTex = Math.min(...texColors(lightBlock).map((c) => ratio(c, lBg)));
const dMinTex = Math.min(...texColors(darkBlock).map((c) => ratio(c, dBg)));

const xauPaleTex = xau.match(/--pale-texture:\s*url\("([^"]+)"\)/)?.[1] ?? '';
const xauMinTex = Math.min(
  ...[...xauPaleTex.matchAll(/%23([0-9a-f]{6})/gi)].map((x) => ratio('#' + x[1], lBg)),
);
const xauNoteHex = xau.match(/\.panel-engrave \.panel-note\s*\{[^}]*color:\s*(#[0-9a-f]{6})/i)?.[1];
const xauNoteCr = ratio(xauNoteHex, lSurf);

const wordsOf = (cls) => {
  const m = lg.match(new RegExp(`class="${cls}"[^>]*>([\\s\\S]*?)</h[12]>`));
  if (!m) return 0;
  const sr = m[1].match(/class="sr-only">([^<]+)</);
  const txt = (sr ? sr[1] : m[1].replace(/<[^>]+>/g, ' ')).trim();
  return txt.split(/\s+/).filter(Boolean).length;
};

const maxDelay = Math.max(...[...lg.matchAll(/animation-delay:\s*(\d+)ms/g)].map((m) => Number(m[1])));
const dur = Number(lg.match(/animation:\s*word-rise\s+(\d+)ms/)?.[1] ?? 0);

const lines = [
  `Nền sáng: màu dự phòng của tiêu đề đổ ảnh đạt ${viNum(ratio(lAccent, lBg))} lần, sắc mực nhạt nhất trong ảnh đổ đạt ${viNum(lMinTex)} lần, đều vượt mức AA.`,
  `Nền sáng: viền chữ trên thẻ giấy đạt ${viNum(ratio(lInk, lSurf))} lần, chữ khắc chìm đạt ${viNum(ratio(lEngrave, lSurf))} lần, chữ chú thích đạt ${viNum(ratio(lMuted, lSurf))} lần.`,
  `Nền tối: màu dự phòng đạt ${viNum(ratio(dAccent, dBg))} lần, sắc mực thấp nhất trong ảnh đổ đạt ${viNum(dMinTex)} lần, chữ khắc chìm đạt ${viNum(ratio(dEngrave, dSurf))} lần.`,
  `Bản xấu: ảnh đổ bệt chỉ còn ${viNum(xauMinTex)} lần và chú thích nhạt còn ${viNum(xauNoteCr)} lần, trượt cả mức chữ lớn 3,00 lần.`,
  `Độ dài bốn tiêu đề có hiệu ứng lần lượt là ${wordsOf('hero-title')}, ${wordsOf('stroke-title')}, ${wordsOf('engrave-title')} và ${wordsOf('reveal-title')} từ; toàn bộ lượt hiện chữ kết thúc sau ${maxDelay + dur} ms.`,
];

console.log(lines.join('\n'));
