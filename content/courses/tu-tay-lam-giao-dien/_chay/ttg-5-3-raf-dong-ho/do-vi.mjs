// Đo nhịp VSync, bước theo thời gian dt cho thanh chữ 72 px/s, gom đọc trước ghi và đồng hồ chung.
const REFRESH_HZ = 60;
const VSYNC_MS = 1000 / REFRESH_HZ;
const WARMUP_MS = 1000;
const MEASURE_SEC = 600;
const TOTAL_SLOTS = REFRESH_HZ * MEASURE_SEC;

const vn = (x, d = 2) => x.toFixed(d).replace('.', ',');

function simulateInterval(intervalMs) {
  const hits = Array(TOTAL_SLOTS).fill(0);
  const endMs = WARMUP_MS + MEASURE_SEC * 1000;
  for (let t = intervalMs; t < endMs; t += intervalMs) {
    if (t >= WARMUP_MS) {
      const idx = Math.floor((t - WARMUP_MS) / VSYNC_MS);
      if (idx < TOTAL_SLOTS) hits[idx] += 1;
    }
  }
  return {
    total: hits.reduce((a, b) => a + b, 0) / MEASURE_SEC,
    zero: hits.filter((n) => n === 0).length / MEASURE_SEC,
    one: hits.filter((n) => n === 1).length / MEASURE_SEC,
    two: hits.filter((n) => n >= 2).length / MEASURE_SEC,
  };
}

const r16 = simulateInterval(16);
const r17 = simulateInterval(17);

console.log(`Màn 60 Hz (${vn(VSYNC_MS)} ms mỗi khung, trung bình ${MEASURE_SEC} giây ổn định):`);
console.log(`Hẹn giờ 16 ms chạy ${vn(r16.total)} lần mỗi giây: ${vn(r16.one)} khung đúng một nhịp, ${vn(r16.two)} khung tính đúp thừa, ${vn(r16.zero)} khung hụt.`);
console.log(`Hẹn giờ 17 ms chạy ${vn(r17.total)} lần mỗi giây: ${vn(r17.one)} khung đúng một nhịp, ${vn(r17.two)} khung tính đúp, ${vn(r17.zero)} khung bị hụt.`);
console.log('requestAnimationFrame chạy 60,00 lần mỗi giây: 60,00 khung khớp một nhịp, 0,00 khung đúp và 0,00 khung hụt.');

const SPEED = 72;
const PER_FRAME = 1.2;
const MAX_DT = 0.05;
const rates = [30, 60, 120, 144];
console.log('');
console.log('So tốc độ thanh chữ chạy (mục tiêu 72 px mỗi giây):');
for (const hz of rates) {
  const perFrameSpeed = PER_FRAME * hz;
  const dtSpeed = SPEED * Math.min(1 / hz, MAX_DT) * hz;
  console.log(`Màn ${hz} Hz: cộng cố định đi ${vn(perFrameSpeed, 1)} px mỗi giây (${vn(perFrameSpeed / SPEED, 2)} lần), tính theo thời gian đi đúng ${vn(dtSpeed, 1)} px mỗi giây.`);
}
const stall500 = SPEED * 0.5;
const tab5s = SPEED * 5;
const clamped = SPEED * MAX_DT;
console.log(`Sau cú khựng 500 ms: không chặn nhảy ${vn(stall500, 1)} px, chặn trần 50 ms chỉ nhích ${vn(clamped, 1)} px.`);
console.log(`Sau 5 giây đổi tab: không chặn nhảy ${vn(tab5s, 1)} px, chặn trần 50 ms chỉ nhích ${vn(clamped, 1)} px.`);

let nextId = 1;
const rafQueue = new Map();
globalThis.document = { hidden: false, addEventListener() {} };
globalThis.requestAnimationFrame = (fn) => { const id = nextId++; rafQueue.set(id, fn); return id; };
globalThis.cancelAnimationFrame = (id) => { rafQueue.delete(id); };

function createClock() {
  const subs = new Set();
  let rafId = 0;
  let last = 0;
  function frame(now) {
    rafId = 0;
    if (document.hidden || !subs.size) { last = 0; return; }
    const dt = last ? Math.min((now - last) / 1000, MAX_DT) : 0;
    last = now;
    const due = [];
    for (const s of subs) {
      s.acc += dt;
      s.elapsed += dt;
      if (!s.interval || s.acc + 1e-9 >= s.interval) {
        s.dt = s.elapsed;
        s.elapsed = 0;
        if (s.interval) s.acc = s.acc >= s.interval ? s.acc % s.interval : 0;
        due.push(s);
      }
    }
    for (const s of due) s.read?.(s.dt, now);
    for (const s of due) s.write?.(s.dt, now);
    if (subs.size && !rafId) rafId = requestAnimationFrame(frame);
  }
  const start = () => { if (!rafId && !document.hidden && subs.size) rafId = requestAnimationFrame(frame); };
  const stop = () => { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } last = 0; };
  return {
    subscribe({ fps = 0, read, write }) {
      const s = { interval: fps > 0 ? 1 / fps : 0, acc: 0, elapsed: 0, dt: 0, read, write };
      subs.add(s);
      start();
      return () => { subs.delete(s); if (!subs.size) stop(); };
    },
  };
}

const clock = createClock();
let separateWakeups = 0;
let rafWakeups = 0;
let workFrames = 0;
let lastActive = -1;
for (const fps of [30, 15, 20, 12]) {
  clock.subscribe({
    fps,
    write() {
      separateWakeups += 1;
      if (lastActive !== rafWakeups) {
        workFrames += 1;
        lastActive = rafWakeups;
      }
    },
  });
}
const stepMs = 1000 / 60;
for (let f = 0; f <= 60; f += 1) {
  const cbs = [...rafQueue.values()];
  rafQueue.clear();
  if (f > 0) rafWakeups += 1;
  for (const fn of cbs) fn(1000 + f * stepMs);
}

function countLayouts(n, interleaved) {
  let dirty = false;
  let layouts = 0;
  const read = () => { if (dirty) { layouts += 1; dirty = false; } };
  const write = () => { dirty = true; };
  if (interleaved) {
    for (let i = 0; i < n; i += 1) { read(); write(); }
  } else {
    for (let i = 0; i < n; i += 1) read();
    for (let i = 0; i < n; i += 1) write();
  }
  if (dirty) layouts += 1;
  return layouts;
}

console.log('');
console.log(`Bốn hiệu ứng chạy riêng (30, 15, 20 và 12 Hz) đánh thức trình duyệt ${separateWakeups} lần mỗi giây.`);
console.log(`Gom vào một đồng hồ chung ở 60 Hz còn ${rafWakeups} lần thức mỗi giây (${workFrames} khung có việc và ${rafWakeups - workFrames} khung rỗi thoát ngay).`);
console.log(`Với 40 thanh đo: đọc và ghi xen kẽ ép dàn trang ${countLayouts(40, true)} lần mỗi khung, đọc hết rồi mới ghi chỉ tốn ${countLayouts(40, false)} lần mỗi khung.`);
