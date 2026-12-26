// 1) Ngân sách khung hình ở các tần số quét phổ biến
for (const hz of [30, 60, 90, 120]) {
  const ms = (1000 / hz).toFixed(2).replace('.', ',');
  console.log(`${String(hz).padStart(3)} Hz: ${ms.padStart(5)} ms mỗi khung`);
}

// 2) setInterval(fn, 16) so với nhịp màn 60 Hz (16,667 ms) trong 1 giây
const frameMs = 1000 / 60;
const hitsPerFrame = new Array(60).fill(0);
for (let t = 16; t <= 1000; t += 16) {
  const frameIndex = Math.min(59, Math.floor(t / frameMs));
  hitsPerFrame[frameIndex]++;
}
const doubleFrames = hitsPerFrame.filter((n) => n >= 2).length;
const totalTicks1s = hitsPerFrame.reduce((a, b) => a + b, 0);
// Chrome và Firefox bóp bộ hẹn giờ ở tab ẩn xuống tối đa khoảng 1 lượt/giây
const hidden10sThrottled = Math.floor(10_000 / 1000);

console.log(`1 giây chạy setInterval(16) trên màn 60 Hz: ${totalTicks1s} lượt trong 60 khung (${doubleFrames} khung chạy hai lần)`);
console.log(`10 giây ẩn tab không dừng: khoảng ${hidden10sThrottled} lượt gọi (bị bóp còn khoảng 1 lượt/giây, so với 0 khi tự dừng)`);
