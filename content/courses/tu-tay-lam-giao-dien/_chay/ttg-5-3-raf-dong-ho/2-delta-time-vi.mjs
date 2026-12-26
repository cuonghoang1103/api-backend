// So sánh bước cộng theo khung (+4 px/khung) với bước tính theo thời gian trôi qua (240 px/s * dt có chặn trần) qua nhiều tần số quét và cú khựng 500 ms.
const TARGET_SPEED = 240;
const STEP_PER_FRAME = 4;
const MAX_DT = 0.05;

const vn = (x, d = 1) => x.toFixed(d).replace('.', ',');

const rates = [30, 60, 120, 144];
console.log('Tần số | Theo khung (+4 px) | Theo thời gian (240*dt) | Tỉ lệ tốc độ (theo khung)');
console.log('-------+--------------------+-------------------------+--------------------------');
for (const hz of rates) {
  let xFrame = 0;
  let xTime = 0;
  const dt = 1 / hz;
  for (let f = 0; f < hz; f += 1) {
    xFrame += STEP_PER_FRAME;
    xTime += TARGET_SPEED * Math.min(dt, MAX_DT);
  }
  const ratio = `${vn(xFrame / TARGET_SPEED, 2)} lần`;
  console.log(
    `${String(`${hz} Hz`).padEnd(6)} | ${String(`${vn(xFrame)} px/s`).padEnd(18)} | ${String(`${vn(xTime)} px/s`).padEnd(23)} | ${ratio}`
  );
}

const stallSec = 0.5;
const unclampedJump = TARGET_SPEED * stallSec;
const clampedJump = TARGET_SPEED * Math.min(stallSec, MAX_DT);
console.log(`Sau cú khựng 500 ms: không chặn dt nhảy +${vn(unclampedJump)} px | chặn trần 50 ms chỉ nhảy +${vn(clampedJump)} px`);
