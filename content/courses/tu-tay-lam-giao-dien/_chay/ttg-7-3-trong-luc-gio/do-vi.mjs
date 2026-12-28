import { performance } from 'node:perf_hooks';

const GRAVITY = 240;
const WIND_EASE = 2.4;
const DRAG = 1.5;
const FORCE_SCALE = 0.42;
const DT = 1 / 60;
const HERO_FRAMES = 96;

const vn = (n, d = 2) => n.toFixed(d).replace('.', ',');

function runMode(withWind, withDrag, frames) {
  let t = 0;
  let wind = 0;
  const p = { x: 300, y: 72, vx: 60, vy: 0 };
  const first3 = [];
  for (let f = 1; f <= frames; f++) {
    t += DT;
    const windTarget = Math.floor(t / 1.0) % 2 === 0 ? 180 : -150;
    if (withWind) wind += (windTarget - wind) * WIND_EASE * DT;
    p.vy += GRAVITY * DT;
    if (withWind) p.vx += wind * DT;
    if (withDrag) {
      p.vx -= p.vx * DRAG * DT;
      p.vy -= p.vy * DRAG * DT;
    }
    p.x += p.vx * DT;
    p.y += p.vy * DT;
    if (f <= 3) first3.push({ f, wind, vx: p.vx, vy: p.vy, x: p.x, y: p.y });
  }
  return { p, wind, first3 };
}

const gOnly = runMode(false, false, HERO_FRAMES);
const gWind = runMode(true, false, HERO_FRAMES);
const full = runMode(true, true, HERO_FRAMES);
const vTermDiscrete = (GRAVITY / DRAG) * (1 - DRAG * DT);
const vTermContinuous = GRAVITY / DRAG;

// Measure real CPU cost of stepping 24 particles over 96 frames on this machine
const t0 = performance.now();
for (let k = 0; k < 24; k++) runMode(true, true, HERO_FRAMES);
const elapsedMs = performance.now() - t0;
const speedNote = elapsedMs < 5
  ? 'dưới 5 ms cho 24 hạt qua 96 khung hình (đo thật bằng performance.now(), con số cụ thể phụ thuộc từng máy)'
  : `khoảng ${Math.ceil(elapsedMs)} ms cho 24 hạt qua 96 khung hình (đo thật bằng performance.now(), phụ thuộc từng máy)`;

const lines = [
  `Hạt mẫu ở khung 1 (chỉ trọng lực): vy tăng thành ${vn(gOnly.first3[0].vy, 1)} px/s, y thành ${vn(gOnly.first3[0].y, 2)} px.`,
  `Hạt mẫu ở khung 2 (chỉ trọng lực): vy tăng thành ${vn(gOnly.first3[1].vy, 1)} px/s, y thành ${vn(gOnly.first3[1].y, 2)} px.`,
  `Hạt mẫu ở khung 3 (chỉ trọng lực): vy tăng thành ${vn(gOnly.first3[2].vy, 1)} px/s, y thành ${vn(gOnly.first3[2].y, 2)} px.`,
  `Gió đổi dần qua 3 khung đầu (đích 180): ${vn(full.first3[0].wind, 2)}, rồi ${vn(full.first3[1].wind, 2)}, rồi ${vn(full.first3[2].wind, 2)} px/s².`,
  `Hạt mẫu ở khung 96 khi chưa có lực cản: y bằng ${vn(gWind.p.y, 1)} px, tốc độ rơi vy lên tới ${vn(gWind.p.vy, 1)} px/s.`,
  `Hạt mẫu ở khung 96 khi có lực cản 1,5: y chỉ ở ${vn(full.p.y, 1)} px (cao hơn ${vn(gWind.p.y - full.p.y, 1)} px), vy còn ${vn(full.p.vy, 1)} px/s và tiến gần mức trần 60 khung ${vn(vTermDiscrete, 0)} px/s (${vn(vTermContinuous, 0)} px/s theo công thức liên tục).`,
  `Độ dài ba mũi tên lực ở khung 96 (tỉ lệ 0,42): trọng lực ${vn(GRAVITY * FORCE_SCALE, 1)} px, gió ${vn(Math.abs(full.wind) * FORCE_SCALE, 1)} px, lực cản ${vn(Math.hypot(-full.p.vx * DRAG, -full.p.vy * DRAG) * FORCE_SCALE, 1)} px.`,
  `Thời gian tính vật lý: ${speedNote}.`
];

console.log(lines.join('\n'));
