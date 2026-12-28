// Measure physics and contrast metrics for the snowfall scene (English)
const W = 920;
const H = 400;
const COUNT = 120;
const WIND = 14;
const SWAY_RATE = 1.4;
const DT = 1 / 60;

const LAYERS = [
  { rMin: 1.1, rMax: 1.8, vyMin: 22, vyMax: 36, alpha: 0.36, sway: 10 },
  { rMin: 1.9, rMax: 2.9, vyMin: 44, vyMax: 68, alpha: 0.64, sway: 18 },
  { rMin: 3.0, rMax: 4.4, vyMin: 78, vyMax: 112, alpha: 0.92, sway: 28 }
];

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildFlakes(rand) {
  const list = [];
  for (let i = 0; i < COUNT; i++) {
    list.push({
      x: rand() * W,
      y: rand() * H,
      r: 2.4,
      vy: 56,
      alpha: 0.72,
      sway: 0,
      phase: rand() * Math.PI * 2,
      layer: 0
    });
  }
  list.forEach((f, i) => {
    const layer = i < COUNT * 0.5 ? 0 : i < COUNT * 0.82 ? 1 : 2;
    const spec = LAYERS[layer];
    const t = rand();
    f.layer = layer;
    f.r = spec.rMin + t * (spec.rMax - spec.rMin);
    f.vy = spec.vyMin + t * (spec.vyMax - spec.vyMin);
    f.alpha = spec.alpha;
    f.sway = spec.sway;
  });
  return list;
}

const rand1 = makeRng(202512);
const flakes = buildFlakes(rand1);

const stats = [0, 1, 2].map((l) => {
  const g = flakes.filter((f) => f.layer === l);
  const avgR = g.reduce((a, f) => a + f.r, 0) / g.length;
  const avgVy = g.reduce((a, f) => a + f.vy, 0) / g.length;
  return { count: g.length, avgR, avgVy };
});

const randNoRec = makeRng(202512);
const noRec = buildFlakes(randNoRec);
let tNo = 0;
for (let k = 0; k < 210; k++) {
  tNo += DT;
  for (const f of noRec) {
    const vx = WIND + Math.sin(tNo * SWAY_RATE + f.phase) * f.sway;
    f.x += vx * DT;
    f.y += f.vy * DT;
  }
}
const lostAfter210 = noRec.filter((f) => f.y > H + f.r || f.x > W + f.r).length;

const randRec = makeRng(202512);
const rec = buildFlakes(randRec);
let tRec = 0;
let wrapsY = 0;
let wrapsX = 0;
for (let k = 0; k < 600; k++) {
  tRec += DT;
  for (const f of rec) {
    const vx = WIND + Math.sin(tRec * SWAY_RATE + f.phase) * f.sway;
    f.x += vx * DT;
    f.y += f.vy * DT;
    if (f.y > H + f.r) {
      f.y = -f.r;
      f.x = randRec() * W;
      wrapsY++;
    }
    if (f.x > W + f.r) {
      f.x = -f.r;
      wrapsX++;
    } else if (f.x < -f.r) {
      f.x = W + f.r;
      wrapsX++;
    }
  }
}

let sx = 200;
let sy = 100;
const trace = [];
for (let k = 1; k <= 3; k++) {
  const time = k * DT;
  const vx = WIND + Math.sin(time * SWAY_RATE) * 28;
  sx += vx * DT;
  sy += 96 * DT;
  trace.push(`Frame ${k}: x = ${sx.toFixed(2)} px, y = ${sy.toFixed(2)} px`);
}

function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}
function contrast(a, b) {
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const ratioSpeed = stats[2].avgVy / stats[0].avgVy;

console.log([
  `Layer breakdown of 120 flakes: far layer has ${stats[0].count} flakes (average radius ${stats[0].avgR.toFixed(2)} px, speed ${stats[0].avgVy.toFixed(1)} px/s), mid layer has ${stats[1].count} flakes (${stats[1].avgR.toFixed(2)} px, ${stats[1].avgVy.toFixed(1)} px/s), near layer has ${stats[2].count} flakes (${stats[2].avgR.toFixed(2)} px, ${stats[2].avgVy.toFixed(1)} px/s).`,
  `Average fall speed of the near layer is ${ratioSpeed.toFixed(2)} times the far layer.`,
  `One near flake starting at (200, 100) with 14 px/s wind and 28 px/s sway: ${trace.join('; ')}.`,
  `After 210 frames (3.5 seconds) without recycling: ${lostAfter210} of 120 flakes have fallen off the canvas.`,
  `After 600 frames (10 seconds) with recycling: the array stays at ${rec.length} flakes, with ${wrapsY} bottom-edge wraps and ${wrapsX} side-edge wraps.`,
  `Heading contrast on light page: ${contrast('#18212e', '#f4f5f7').toFixed(2)}:1; heading on dark page: ${contrast('#eaf0f7', '#0d131c').toFixed(2)}:1; secondary text on light page: ${contrast('#526071', '#f4f5f7').toFixed(2)}:1; secondary text on dark page: ${contrast('#9aa9bc', '#0d131c').toFixed(2)}:1.`
].join('\n'));
