// Calculate uncompressed RGBA (4 bytes/pixel) compositor layer backing memory.
const BYTES_PER_PIXEL = 4;

const cases = [
  { label: 'Icon button (48x48, 2x DPR, x1)', w: 48, h: 48, dpr: 2, count: 1 },
  { label: 'Product card (320x420, 2x DPR, x1)', w: 320, h: 420, dpr: 2, count: 1 },
  { label: 'Mobile drawer (390x844, 3x DPR, x1)', w: 390, h: 844, dpr: 3, count: 1 },
  { label: 'Desktop overlay (1440x900, 2x DPR, x1)', w: 1440, h: 900, dpr: 2, count: 1 },
  { label: '200 cards permanent will-change (2x DPR)', w: 320, h: 420, dpr: 2, count: 200 },
  { label: '200 cards permanent will-change (3x DPR)', w: 320, h: 420, dpr: 3, count: 200 },
];

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1).padStart(6) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2).padStart(6) + ' MB';
}

for (const c of cases) {
  const physW = c.w * c.dpr;
  const physH = c.h * c.dpr;
  const bytes = physW * physH * BYTES_PER_PIXEL * c.count;
  const pxText = `${physW}x${physH}`.padStart(9);
  console.log(`${c.label.padEnd(42)} ${pxText} px  -> ${formatBytes(bytes)}`);
}
