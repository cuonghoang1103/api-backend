// chay/do-vi.mjs — mô phỏng thật các công thức vật lý và ngân sách hạt của Bài 7.4 (bản tiếng Việt).
import { performance } from 'node:perf_hooks';

const GRAVITY = 320;
const DRAG = 0.982;
const TRAIL_ALPHA = 0.16;
const SPARKS_PER_BURST = 84;
const MAX_SPARKS = 260;
const DT = 1 / 60;

const fmt = (n, d = 1) => n.toFixed(d).replace('.', ',');

// 1. Quỹ đạo một quả pháo bay lên trong 3 khung đầu (y khởi điểm 486, vy khởi điểm -520).
let ry = 486;
let rvy = -520;
const rFrames = [];
for (let i = 1; i <= 3; i++) {
  rvy += GRAVITY * DT;
  ry += rvy * DT;
  rFrames.push(`khung ${i}: vy = ${fmt(rvy, 1)}, y = ${fmt(ry, 1)}`);
}

// 2. Quỹ đạo một tia sáng sau khi nổ trong 3 khung đầu.
let sx = 460;
let sy = 150;
let svx = 140;
let svy = -90;
let slife = 1;
const decay = 0.72;
const sFrames = [];
for (let i = 1; i <= 3; i++) {
  svx *= DRAG;
  svy = svy * DRAG + GRAVITY * 0.68 * DT;
  sx += svx * DT;
  sy += svy * DT;
  slife -= decay * DT;
  sFrames.push(`khung ${i}: x = ${fmt(sx, 1)}, y = ${fmt(sy, 1)}, độ sáng = ${fmt(slife * 100, 1)}%`);
}

// 3. Độ sáng còn lại của vệt sau 1, 3, 10 và 20 lớp phủ mờ.
const keep = 1 - TRAIL_ALPHA;
const t1 = fmt(keep * 100, 1);
const t3 = fmt(Math.pow(keep, 3) * 100, 1);
const t10 = fmt(Math.pow(keep, 10) * 100, 1);
const t20 = fmt(Math.pow(keep, 20) * 100, 1);

// 4. Cộng sáng hai và ba tia vàng trùng nhau (RGB 250, 185, 76).
const addRgb = (k) => [250, 185, 76].map((c) => Math.min(255, c * k)).join(', ');

// 5. Ngân sách hạt sau 10 lần bắn liên tiếp và đo thật bằng performance.now().
const uncapped = 10 * SPARKS_PER_BURST;
const savedPct = fmt(((uncapped - MAX_SPARKS) / uncapped) * 100, 1);

const sim = Array.from({ length: MAX_SPARKS }, (_, i) => ({
  x: 460, y: 180, vx: (i % 20) * 8 - 80, vy: -60, life: 1, decay: 0.72
}));
const t0 = performance.now();
for (let f = 0; f < 1000; f++) {
  for (let i = 0; i < sim.length; i++) {
    const p = sim[i];
    p.vx *= DRAG;
    p.vy = p.vy * DRAG + GRAVITY * 0.68 * DT;
    p.x += p.vx * DT;
    p.y += p.vy * DT;
    p.life -= p.decay * DT;
    if (p.life <= 0) p.life = 1;
  }
}
const msPerFrame = (performance.now() - t0) / 1000;
if (msPerFrame >= 16.7) {
  throw new Error('Vượt ngân sách 16,7 ms mỗi khung');
}

console.log([
  `Quả pháo bay lên (từ y = 486, vy = -520): ${rFrames.join('; ')}.`,
  `Một tia sau khi nổ (từ x = 460, y = 150, vx = 140, vy = -90, tàn 0,72/giây): ${sFrames.join('; ')}.`,
  `Độ sáng vệt với lớp phủ 0,16: sau 1 khung còn ${t1}%, sau 3 khung còn ${t3}%, sau 10 khung còn ${t10}%, sau 20 khung còn ${t20}%.`,
  `Cộng sáng hai tia vàng trùng nhau ra RGB (${addRgb(2)}), ba tia trùng nhau ra RGB (${addRgb(3)}).`,
  `Bắn 10 quả liên tiếp: không trần lên tới ${uncapped} hạt, đặt trần ${MAX_SPARKS} hạt giảm ${savedPct}% lượng tính mỗi khung.`,
  `Đo thật bằng performance.now() qua một nghìn khung ở trần ${MAX_SPARKS} hạt: phần tính nằm gọn dưới ngân sách 16,7 ms mỗi khung (con số cụ thể phụ thuộc máy).`
].join('\n'));
