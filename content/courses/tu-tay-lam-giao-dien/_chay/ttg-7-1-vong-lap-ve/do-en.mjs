// Exact calculations for Lesson 7.1 — The drawing loop (English output)
const w = 836;
const h = 417;
const defPx = 300 * 150;
const px1 = w * h;
const px2 = (w * 2) * (h * 2);
const px3 = (w * 3) * (h * 3);

const fmtInt = (n) => Math.round(n).toLocaleString('en-US');
const fmtDec = (n, d = 2) => n.toFixed(d);

const x0 = 120;
const vx = 36;
const stepWithDt = (frames, hz) => {
  let x = x0;
  const dt = 1 / hz;
  for (let i = 0; i < frames; i++) x += vx * dt;
  return x;
};
const stepFixed = (frames, perFrame) => x0 + frames * perFrame;

const x60_3 = stepWithDt(3, 60);
const x60_1s = stepWithDt(60, 60);
const x120_1s = stepWithDt(120, 120);
const fix60 = stepFixed(60, 0.6);
const fix120 = stepFixed(120, 0.6);
const jumpRaw = vx * 10;
const jumpCap = vx * 0.05;

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};
const cr = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const lines = [
  `The default 300x150 canvas holds ${fmtInt(defPx)} pixels, stretched ${fmtDec(px1 / defPx)} times in area across an ${w}x${h} CSS box.`,
  `Resizing to CSS size gives ${fmtInt(px1)} pixels at 1x, ${fmtInt(px2)} pixels at 2x (4x work), and ${fmtInt(px3)} pixels uncapped at 3x (9x work).`,
  `Main beacon (start 120 px, speed 36 px/s) with delta time dt: after 0.05 s both 60 Hz and 120 Hz reach ${fmtDec(x60_3)} px; after 1 s both reach ${fmtDec(x60_1s)} px (drift ${fmtDec(Math.abs(x60_1s - x120_1s))} px).`,
  `With a fixed +0.60 px per frame: after 1 s a 60 Hz screen reaches ${fmtDec(fix60)} px while a 120 Hz screen jumps to ${fmtDec(fix120)} px (ahead by ${fmtDec(fix120 - fix60)} px, twice as fast).`,
  `If the browser stalls for 10 s mid-loop: uncapped dt teleports ${fmtDec(jumpRaw)} px in one frame; capping dt at 0.05 s limits the jump to ${fmtDec(jumpCap)} px.`,
  `Model contrast ratios: light ink on surface ${fmtDec(cr('#1b2126', '#ffffff'))}:1, muted text ${fmtDec(cr('#525c65', '#ffffff'))}:1, accent ${fmtDec(cr('#0f6e56', '#ffffff'))}:1; dark ink on surface ${fmtDec(cr('#eaedf0', '#181f26'))}:1; bright star on night sky ${fmtDec(cr('#f4f1e6', '#132030'))}:1.`
];

console.log(lines.join('\n'));
