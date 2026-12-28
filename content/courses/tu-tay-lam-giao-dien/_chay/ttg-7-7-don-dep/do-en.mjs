// Deterministic measurements for lesson ttg-7-7-don-dep (EN)
const width = 920;
const height = 340;
const mobileWidth = 336;
const mobileHeight = 250;
const particleCount = 48;

function fmtInt(n) {
  return Math.round(n).toLocaleString('en-US');
}

function bufferMB(w, h, dpr) {
  return (w * dpr * h * dpr * 4) / (1024 * 1024);
}

function luminance(hex) {
  const k = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(k.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const dt = 0.016;
let x = 120;
let y = 200;
const vx = 18;
const vy = -12;
const frames = [];
for (let i = 1; i <= 3; i++) {
  x += vx * dt;
  y += vy * dt;
  frames.push(`Frame ${i}: x is ${x.toFixed(2)} px, y is ${y.toFixed(2)} px`);
}

const mb1 = bufferMB(width, height, 1);
const mb2 = bufferMB(width, height, 2);
const mb3 = bufferMB(width, height, 3);
const mbMobile2 = bufferMB(mobileWidth, mobileHeight, 2);
const mbMobile3 = bufferMB(mobileWidth, mobileHeight, 3);
const frames5Min = 60 * 300;
const updates1Loop = frames5Min * particleCount;
const updates3Loops = updates1Loop * 3;

console.log([
  `Sample lantern starts at (120, 200) moving right at 18 px/s and upward at 12 px/s:`,
  ...frames,
  `Backing buffer for the 920 by 340 stage at 1x density: ${mb1.toFixed(2)} MB`,
  `Backing buffer for 920 by 340 at 2x density (high-DPI screen): ${mb2.toFixed(2)} MB`,
  `Backing buffer for 920 by 340 if uncapped at 3x density: ${mb3.toFixed(2)} MB`,
  `Backing buffer on a 390 px screen (336 by 250 stage) at 2x vs 3x: ${mbMobile2.toFixed(2)} MB vs ${mbMobile3.toFixed(2)} MB`,
  `Backing buffer after resetting width and height to 0: 0 KB`,
  `One forgotten loop after 5 minutes scrolled off-screen (open tab, 60 fps): ${fmtInt(frames5Min)} wasted frames and ${fmtInt(updates1Loop)} particle updates`,
  `Three overlapping loops scrolled off-screen for 5 minutes without cleanup: ${fmtInt(frames5Min * 3)} wasted frames and ${fmtInt(updates3Loops)} particle updates`,
  `Light mode primary text contrast: ${contrast('#1a211e', '#ffffff').toFixed(2)}:1 (passes AAA)`,
  `Light mode muted text contrast: ${contrast('#525c57', '#ffffff').toFixed(2)}:1 (passes AA)`,
  `Light mode primary button contrast: ${contrast('#ffffff', '#0f6e56').toFixed(2)}:1 (passes AA)`,
  `Dark mode primary text contrast: ${contrast('#ebeae4', '#1a2023').toFixed(2)}:1 (passes AAA)`,
  `Ugly version status text contrast: ${contrast('#9ba4b0', '#e9edf2').toFixed(2)}:1 (fails AA)`
].join('\n'));
