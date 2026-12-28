// Computes Kibi's soft-arm coordinates, bend depth, and elbow clearance (English).
const MAX_REACH = 74;
const BEND_FACTOR = 0.72;
const OUT_X = 0.8;
const OUT_Y = 0.6;
const TORSO_LEFT = 108;
const TORSO_RIGHT = 212;

const fmt = (n, d = 1) => n.toFixed(d);

function measureArm(shoulder, target, side) {
  const dx = target.x - shoulder.x;
  const dy = target.y - shoulder.y;
  const raw = Math.hypot(dx, dy) || 1;
  const dist = Math.min(raw, MAX_REACH);
  const hx = shoulder.x + (dx / raw) * dist;
  const hy = shoulder.y + (dy / raw) * dist;
  const midX = (shoulder.x + hx) / 2;
  const midY = (shoulder.y + hy) / 2;
  const bend = Math.sqrt(MAX_REACH * MAX_REACH - dist * dist) * BEND_FACTOR;

  const cx = midX + side * OUT_X * bend;
  const cy = midY + OUT_Y * bend;
  const curveMidX = 0.25 * shoulder.x + 0.5 * cx + 0.25 * hx;
  const curveMidY = 0.25 * shoulder.y + 0.5 * cy + 0.25 * hy;

  const ux = (hx - shoulder.x) / dist;
  const uy = (hy - shoulder.y) / dist;
  const bulge = Math.abs((curveMidX - midX) * (-uy) + (curveMidY - midY) * ux);

  const naiveCx = midX + (-uy * side) * bend;
  const naiveCy = midY + (ux * side) * bend;
  const naiveMidX = 0.25 * shoulder.x + 0.5 * naiveCx + 0.25 * hx;

  let arcLen = 0;
  let px = shoulder.x;
  let py = shoulder.y;
  for (let i = 1; i <= 80; i++) {
    const t = i / 80;
    const u = 1 - t;
    const x = u * u * shoulder.x + 2 * u * t * cx + t * t * hx;
    const y = u * u * shoulder.y + 2 * u * t * cy + t * t * hy;
    arcLen += Math.hypot(x - px, y - py);
    px = x;
    py = y;
  }

  return { dist, bend, cx, cy, curveMidX, curveMidY, bulge, naiveMidX, arcLen };
}

function waveTarget(progress) {
  const swing = Math.sin(progress * Math.PI * 4) * Math.sin(progress * Math.PI);
  return { x: 254 + swing * 12, y: 158 - Math.abs(swing) * 6 };
}

const litReach = Math.hypot(1.5, 1.5) + 6.5;
const waveOpen = measureArm({ x: 212, y: 198 }, waveTarget(0), 1);
const wavePeakPt = waveTarget(0.625);
const wavePeak = measureArm({ x: 212, y: 198 }, wavePeakPt, 1);
const restRight = measureArm({ x: 212, y: 198 }, { x: 224, y: 248 }, 1);
const restLeft = measureArm({ x: 108, y: 198 }, { x: 92, y: 248 }, -1);
const naiveCutRight = TORSO_RIGHT - restRight.naiveMidX;
const safeClearRight = restRight.curveMidX - TORSO_RIGHT;
const naiveCutLeft = restLeft.naiveMidX - TORSO_LEFT;
const safeClearLeft = TORSO_LEFT - restLeft.curveMidX;

console.log(`13-unit lit stroke shifted (-1.5, -1.5): farthest edge sits at ${fmt(litReach, 2)} viewBox units, cleanly inside the 9-unit shadow radius.`);
console.log(`Opening and ending wave frame (progress 0) at (254, 158): shoulder-to-hand distance ${fmt(waveOpen.dist)} units, elbow pull ${fmt(waveOpen.bend)} units, Q control point at (${fmt(waveOpen.cx)}, ${fmt(waveOpen.cy)}), mid-curve bulge ${fmt(waveOpen.bulge)} units, arc length ${fmt(waveOpen.arcLen)} units.`);
console.log(`Widest wave peak (progress 0.625): hand at (${fmt(wavePeakPt.x)}, ${fmt(wavePeakPt.y)}), Q control point at (${fmt(wavePeak.cx)}, ${fmt(wavePeak.cy)}), mid-curve bulge ${fmt(wavePeak.bulge)} units.`);
console.log(`Right arm resting at (224, 248) with naive perpendicular: elbow midpoint sinks ${fmt(naiveCutRight)} units inside the torso (x = ${fmt(restRight.naiveMidX)} vs torso edge 212).`);
console.log(`Same resting pose with (0.8, 0.6) bias: elbow midpoint clears the torso by ${fmt(safeClearRight)} units (x = ${fmt(restRight.curveMidX)}), arc length ${fmt(restRight.arcLen)} units.`);
console.log(`Left arm resting at (92, 248): naive perpendicular cuts ${fmt(naiveCutLeft)} units into the torso, while (-0.8, 0.6) keeps the elbow ${fmt(safeClearLeft)} units outside the left edge.`);
