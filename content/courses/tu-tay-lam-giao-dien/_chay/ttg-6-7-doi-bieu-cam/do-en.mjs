const POSES = {
  happy: { mouthW: 18, mouthCurve: 14, mouthOpen: 0, mouthX: 0, browLY: 89, browRY: 89, browTilt: 0, browArch: 5 },
  sad: { mouthW: 14, mouthCurve: -12, mouthOpen: 0, mouthX: 0, browLY: 92, browRY: 92, browTilt: 4, browArch: 1 },
  surprised: { mouthW: 8, mouthCurve: 0, mouthOpen: 18, mouthX: 0, browLY: 85, browRY: 85, browTilt: 0, browArch: 7 },
  thinking: { mouthW: 12, mouthCurve: -2, mouthOpen: 0, mouthX: 7, browLY: 93, browRY: 86, browTilt: -2, browArch: 2 },
};

const NAMES = {
  happy: 'Happy',
  sad: 'Sad',
  surprised: 'Surprised',
  thinking: 'Thinking',
};

const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const mixPose = (a, b, t) => {
  const out = {};
  for (const k of Object.keys(a)) out[k] = lerp(a[k], b[k], t);
  return out;
};

const fmt = (n, d = 1) => Number(n).toFixed(d);

function mouthMetrics(p) {
  const my = 133 - p.mouthCurve * 0.25;
  const yTopCtrl = my + p.mouthCurve - p.mouthOpen * 0.5;
  const yBotCtrl = my + p.mouthCurve + p.mouthOpen * 0.5;
  const yTop = 0.25 * my + 0.75 * yTopCtrl;
  const yBot = 0.25 * my + 0.75 * yBotCtrl;
  const minY = Math.min(my, yTop, yBot) - 2;
  const maxY = Math.max(my, yTop, yBot) + 2;
  return {
    width: p.mouthW * 2 + 4,
    height: maxY - minY,
    lipGap: Math.abs(yBot - yTop),
    bottomGap: 148 - maxY,
  };
}

function browClearance(p) {
  let minVisorGap = Infinity;
  let minEyeGap = Infinity;
  const halfStroke = 1.75;
  const specs = [
    { x0: 124, y0: p.browLY + p.browTilt, cx: 136, cy: p.browLY - p.browArch, x1: 148, y1: p.browLY - p.browTilt, ex: 136, ey: 110 },
    { x0: 172, y0: p.browRY - p.browTilt, cx: 184, cy: p.browRY - p.browArch, x1: 196, y1: p.browRY + p.browTilt, ex: 184, ey: 110 },
  ];
  for (const b of specs) {
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const u = 1 - t;
      const x = u * u * b.x0 + 2 * u * t * b.cx + t * t * b.x1;
      const y = u * u * b.y0 + 2 * u * t * b.cy + t * t * b.y1;
      minVisorGap = Math.min(minVisorGap, y - halfStroke - 76);
      minEyeGap = Math.min(minEyeGap, Math.hypot(x - b.ex, y - b.ey) - 12 - halfStroke);
    }
  }
  return { minVisorGap, minEyeGap };
}

function relLum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

function contrast(a, b) {
  const la = relLum(a);
  const lb = relLum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const scaleDesktop = 288 / 320;
const scaleMobile = 248 / 320;
console.log(
  `Display scale for the 320 viewBox: ${fmt(scaleDesktop, 1)}x on desktop (288 px) and ${fmt(scaleMobile, 3)}x at 390 px mobile (248 px).`
);

for (const [key, pose] of Object.entries(POSES)) {
  const m = mouthMetrics(pose);
  const b = browClearance(pose);
  console.log(
    `${NAMES[key]}: mouth width ${fmt(m.width)} viewBox units, height ${fmt(m.height)} units, bottom visor clearance ${fmt(m.bottomGap)} units; brow clearance ${fmt(b.minVisorGap)} units from visor top and ${fmt(b.minEyeGap)} units from the eyes.`
  );
}

const rawMid = 110 / 340;
const easedMid = easeOutCubic(rawMid);
const atMid = mixPose(POSES.happy, POSES.surprised, easedMid);
const mMid = mouthMetrics(atMid);
const mFromCurrent = mouthMetrics(mixPose(atMid, POSES.sad, 0));
const mFromOldTarget = mouthMetrics(mixPose(POSES.surprised, POSES.sad, 0));
const curJumpGap = Math.abs(mFromCurrent.lipGap - mMid.lipGap);
const curJumpWidth = Math.abs(mFromCurrent.width - mMid.width);
const badJumpGap = Math.abs(mFromOldTarget.lipGap - mMid.lipGap);
const badJumpWidth = Math.abs(mFromOldTarget.width - mMid.width);

console.log(
  `At 110 ms out of 340 ms (eased progress ${fmt(easedMid * 100)}%): the mouth width is ${fmt(mMid.width)} viewBox units and its visible lip gap is ${fmt(mMid.lipGap)} units.`
);
console.log(
  `Switching to Sad at 110 ms: starting from currentPose gives a ${fmt(curJumpGap)}-unit lip-gap jump and ${fmt(curJumpWidth)}-unit width jump; mistakenly starting from the old Surprised target snaps the lip gap by ${fmt(badJumpGap)} units and width by ${fmt(badJumpWidth)} units in a single frame.`
);
console.log(
  `Active button contrast is ${fmt(contrast('#ffffff', '#0f6e56'), 2)}:1 on light and ${fmt(contrast('#121617', '#6fd0ae'), 2)}:1 on dark; caption text reaches ${fmt(contrast('#56615b', '#ffffff'), 2)}:1 on light and ${fmt(contrast('#a1aea8', '#192022'), 2)}:1 on dark.`
);
console.log(
  `Ugly version: the loud lime active button drops to ${fmt(contrast('#ffffff', '#c9ff4f'), 2)}:1 and the pale caption drops to ${fmt(contrast('#b7beb9', '#ffffff'), 2)}:1.`
);
