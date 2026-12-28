// Đo thật các con số vật lý và hiệu năng của bài 7.5 (bản tiếng Việt).
import { performance } from 'node:perf_hooks';

const W = 878;
const H = 440;
const DT = 1 / 60;
const FRAMES = 44;
const SEED = 39;
const WALL_BOUNCE = 0.78;
const BALL_BOUNCE = 0.84;
const DRAG = 0.35;
const SEPARATION = 0.5;

const vn = (n, d = 1) => n.toFixed(d).replace('.', ',');

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeMarbles() {
  const rand = makeRng(SEED);
  const scale = Math.min(1, W / 680);
  const cols = 4;
  const rows = 3;
  const list = [];
  for (let i = 0; i < 11; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const r = Math.round((21 + rand() * 14) * scale);
    const cx = (col + 0.5 + (rand() - 0.5) * 0.36) * (W / cols);
    const cy = (row + 0.5 + (rand() - 0.5) * 0.32) * (H / rows);
    const angle = rand() * Math.PI * 2;
    const speed = (130 + rand() * 150) * scale;
    list.push({
      x: Math.max(r + 8, Math.min(W - r - 8, cx)),
      y: Math.max(r + 8, Math.min(H - r - 8, cy)),
      r,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed
    });
  }
  return list;
}

function stepSim(ms, mode, ripples) {
  const damp = Math.max(0, 1 - DRAG * DT);
  for (const b of ms) {
    b.vx *= damp;
    b.vy *= damp;
    b.x += b.vx * DT;
    b.y += b.vy * DT;
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * WALL_BOUNCE; }
    else if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * WALL_BOUNCE; }
    if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * WALL_BOUNCE; }
    else if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy) * WALL_BOUNCE; }
  }
  if (mode >= 3) {
    for (let i = 0; i < ms.length; i++) {
      for (let j = i + 1; j < ms.length; j++) {
        const a = ms[i];
        const b = ms[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.r + b.r;
        const distSq = dx * dx + dy * dy;
        if (distSq >= minDist * minDist) continue;
        const dist = Math.sqrt(distSq) || 0.001;
        const nx = dx / dist;
        const ny = dy / dist;
        const push = (minDist - dist) * SEPARATION;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
        if (mode >= 4) {
          const vnRel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (vnRel < 0) {
            const imA = 1 / (a.r * a.r);
            const imB = 1 / (b.r * b.r);
            const imp = -(1 + BALL_BOUNCE) * vnRel / (imA + imB);
            a.vx -= imp * imA * nx;
            a.vy -= imp * imA * ny;
            b.vx += imp * imB * nx;
            b.vy += imp * imB * ny;
            if (Math.abs(vnRel) > 35 && ripples) ripples.push({ age: 0 });
          }
        }
      }
    }
  }
  if (ripples) {
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].age += DT;
      if (ripples[i].age > 0.34) ripples.splice(i, 1);
    }
  }
}

function runPreview(mode) {
  const ms = makeMarbles();
  const ripples = [];
  let totalHits = 0;
  for (let f = 0; f < FRAMES; f++) {
    const before = ripples.length;
    stepSim(ms, mode, ripples);
    if (ripples.length > before) totalHits += ripples.length - before;
  }
  let ovCount = 0;
  let maxOv = 0;
  for (let i = 0; i < ms.length; i++) {
    for (let j = i + 1; j < ms.length; j++) {
      const d = Math.hypot(ms[j].x - ms[i].x, ms[j].y - ms[i].y);
      const minD = ms[i].r + ms[j].r;
      if (d < minD - 0.05) {
        ovCount++;
        maxOv = Math.max(maxOv, minD - d);
      }
    }
  }
  return { ovCount, maxOv, activeRipples: ripples.length, totalHits };
}

const r1 = runPreview(1);
const r3 = runPreview(3);
const r4 = runPreview(4);

// 3-frame wall bounce check (without drag, pure wall formula)
let wx = 564;
let wvx = 360;
const wr = 24;
const wLimit = 600 - wr;
const wFrames = [];
for (let f = 1; f <= 3; f++) {
  wx += wvx * DT;
  if (wx >= wLimit) {
    wx = wLimit;
    wvx = -Math.abs(wvx) * WALL_BOUNCE;
  }
  wFrames.push({ f, x: wx, vx: wvx });
}

// Equal-radius head-on bounce check
const vA0 = 240;
const vB0 = 0;
const im = 1 / (20 * 20);
const imp = -(1 + BALL_BOUNCE) * (vB0 - vA0) / (im + im);
const vA1 = vA0 - imp * im;
const vB1 = vB0 + imp * im;
const keKeep = ((vA1 * vA1 + vB1 * vB1) / (vA0 * vA0)) * 100;
const keLoss = 100 - keKeep;

// Real performance.now() benchmark over 2,000 frames
const benchMs = makeMarbles();
const t0 = performance.now();
for (let f = 0; f < 2000; f++) stepSim(benchMs, 4, null);
const perFrameMs = (performance.now() - t0) / 2000;
const perfLine = perFrameMs < 1
  ? 'Đo bằng performance.now() qua 2000 khung (11 bi, 55 cặp): trung bình dưới 1 ms mỗi khung, dưới xa ngưỡng 16,7 ms (số chính xác phụ thuộc máy).'
  : `Đo bằng performance.now() qua 2000 khung (11 bi, 55 cặp): trung bình ${vn(perFrameMs, 2)} ms mỗi khung (số chính xác phụ thuộc máy).`;

console.log([
  `Số cặp cần kiểm tra với 11 viên bi: 55 cặp mỗi khung (11 × 10 / 2), giảm hơn một nửa so với 121 cặp nếu lặp từ đầu.`,
  `Khung dừng 44 ở Bước 1 và 2 (chưa tách chồng lấn): ${r1.ovCount} cặp đang chui vào nhau, sâu nhất ${vn(r1.maxOv)} px.`,
  `Khung dừng 44 ở Bước 3 (đã tách chồng lấn): ${r3.ovCount} cặp chui vào nhau, độ chồng sâu nhất ${vn(r3.maxOv)} px.`,
  `Khung dừng 44 ở Bước 4 và 5 (đã tách và nảy): ${r4.ovCount} cặp chồng lấn, ${r4.activeRipples} vòng sóng va chạm còn hiện.`,
  `Kiểm 3 khung nảy tường (bi bán kính 24 px, biên phải 576 px): khung 1 ở ${vn(wFrames[0].x)} px (${vn(wFrames[0].vx)} px/s), khung 2 chạm biên ở ${vn(wFrames[1].x)} px (${vn(wFrames[1].vx)} px/s), khung 3 lùi về ${vn(wFrames[2].x)} px.`,
  `Va chạm trực diện hai bi bằng nhau (240 px/s đụng bi đứng yên, hệ số nảy 0,84): bi đánh còn ${vn(vA1)} px/s, bi bị đánh đi ${vn(vB1)} px/s, giữ ${vn(keKeep)} phần trăm động năng và mất ${vn(keLoss)} phần trăm.`,
  perfLine
].join('\n'));
