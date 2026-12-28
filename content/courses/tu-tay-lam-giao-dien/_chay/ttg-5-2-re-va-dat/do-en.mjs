// Upper-bound VRAM estimate for uncompressed RGBA compositor layers (4 bytes per physical pixel)
// and theoretical count of cards below a 900 px viewport at the top of a vertical feed.
const BYTES_PER_PIXEL = 4;

const vramCases = [
  { label: 'One icon button (48x48, 2x DPR)', w: 48, h: 48, dpr: 2, count: 1 },
  { label: 'One content card (320x420, 2x DPR)', w: 320, h: 420, dpr: 2, count: 1 },
  { label: 'One mobile sidebar (390x844, 3x DPR)', w: 390, h: 844, dpr: 3, count: 1 },
  { label: '200 cards with static will-change (320x420, 2x DPR)', w: 320, h: 420, dpr: 2, count: 200 },
  { label: '200 cards with static will-change (320x420, 3x DPR)', w: 320, h: 420, dpr: 3, count: 200 },
];

function formatMemEn(bytes) {
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

for (const c of vramCases) {
  const physW = c.w * c.dpr;
  const physH = c.h * c.dpr;
  const bytes = physW * physH * BYTES_PER_PIXEL * c.count;
  console.log(`${c.label}: ${physW}x${physH} px bitmap, upper bound about ${formatMemEn(bytes)}.`);
}

const viewportHeight = 900;
const cardHeight = 260;
const gap = 16;
const pitch = cardHeight + gap;

for (const total of [20, 100, 500]) {
  const visible = Math.min(total, Math.ceil((viewportHeight + gap) / pitch));
  const offscreen = total - visible;
  const pct = ((offscreen / total) * 100).toFixed(1);
  console.log(`Feed of ${total} cards (260 px tall, 16 px gap): ${visible} in viewport, ${offscreen} below viewport (${pct}%).`);
}
