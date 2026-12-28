// Đo thông số vật lý và tương phản của cảnh tuyết rơi (bản tiếng Việt)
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

function vn(n, d = 2) {
  return n.toFixed(d).replace('.', ',');
}

function buildFlakes(rand) {
  const list = [];
  for (let i = 0; i < COUNT; i++) {
    const f = {
      x: rand() * W,
      y: rand() * H,
      r: 2.4,
      vy: 56,
      alpha: 0.72,
      sway: 0,
      phase: rand() * Math.PI * 2,
      layer: 0
    };
    list.push(f);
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

// 1. Mô phỏng không tái dùng trong 210 khung (3,5 giây)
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

// 2. Mô phỏng có tái dùng trong 600 khung (10 giây)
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

// 3. Quỹ đạo 3 khung hình của một hạt lớp gần (x=200, y=100, vy=96, sway=28, phase=0)
let sx = 200;
let sy = 100;
const trace = [];
for (let k = 1; k <= 3; k++) {
  const time = k * DT;
  const vx = WIND + Math.sin(time * SWAY_RATE) * 28;
  sx += vx * DT;
  sy += 96 * DT;
  trace.push(`Khung ${k}: x = ${vn(sx, 2)} px, y = ${vn(sy, 2)} px`);
}

// 4. Tương phản chữ trên nền sáng và nền tối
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
  `Phân bổ 120 hạt theo ba lớp: lớp xa ${stats[0].count} hạt (bán kính trung bình ${vn(stats[0].avgR)} px, tốc độ ${vn(stats[0].avgVy, 1)} px/giây), lớp giữa ${stats[1].count} hạt (${vn(stats[1].avgR)} px, ${vn(stats[1].avgVy, 1)} px/giây), lớp gần ${stats[2].count} hạt (${vn(stats[2].avgR)} px, ${vn(stats[2].avgVy, 1)} px/giây).`,
  `Tốc độ rơi trung bình của lớp gần gấp ${vn(ratioSpeed, 2)} lần lớp xa.`,
  `Một hạt lớp gần bắt đầu ở (200, 100) với gió 14 px/giây và biên độ lắc 28 px/giây: ${trace.join('; ')}.`,
  `Sau 210 khung hình (3,5 giây) nếu không tái dùng: ${lostAfter210} trên 120 hạt đã rơi khỏi khung vẽ.`,
  `Sau 600 khung hình (10 giây) có tái dùng: mảng vẫn giữ đúng ${rec.length} hạt, đã đưa vòng lại ${wrapsY} lượt qua cạnh đáy và ${wrapsX} lượt qua hai cạnh bên.`,
  `Tương phản tiêu đề nền sáng: ${vn(contrast('#18212e', '#f4f5f7'), 2)} lần; tiêu đề nền tối: ${vn(contrast('#eaf0f7', '#0d131c'), 2)} lần; chữ phụ nền sáng: ${vn(contrast('#526071', '#f4f5f7'), 2)} lần; chữ phụ nền tối: ${vn(contrast('#9aa9bc', '#0d131c'), 2)} lần.`
].join('\n'));
