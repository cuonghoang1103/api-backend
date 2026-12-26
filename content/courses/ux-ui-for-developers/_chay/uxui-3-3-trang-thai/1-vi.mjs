// Tính lựa chọn chỉ báo tải (mốc Nielsen + ngưỡng chờ 200 ms)
// và điểm CLS theo W3C Layout Instability trên màn hình 390 x 844 px.

const latencies = [60, 180, 650, 2400, 14000];

const fmtInt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const fmtDec = (n, d = 3) => n.toFixed(d).replace('.', ',');

function pickLoadingUi(ms) {
  if (ms < 100) return 'không hiện gì (cảm giác tức thì, dưới 100 ms)';
  if (ms < 200) return 'không hiện gì (trong ngưỡng chờ 200 ms, tránh nháy)';
  if (ms <= 1000) return 'khung xương khớp cỡ (giữ liền mạch, từ 200 ms đến 1.000 ms)';
  if (ms <= 10000) return 'khung xương khớp cỡ (phản hồi rõ ràng, từ 1 đến 10 giây)';
  return 'thanh phần trăm kèm nút Huỷ (vượt ngưỡng 10 giây)';
}

console.log('=== Chỉ báo tải theo thời gian phản hồi ===');
for (const ms of latencies) {
  console.log(`${fmtInt(ms).padStart(6)} ms: ${pickLoadingUi(ms)}`);
}

const VIEWPORT_W = 390;
const VIEWPORT_H = 844;
const LIST_TOP = 140;
const LOADED_H = 360;
const BELOW_H = 260;

function calcCls(placeholderH) {
  const beforeStart = LIST_TOP + placeholderH;
  const beforeEnd = Math.min(VIEWPORT_H, beforeStart + BELOW_H);
  const afterStart = LIST_TOP + LOADED_H;
  const afterEnd = Math.min(VIEWPORT_H, afterStart + BELOW_H);

  const shift = Math.abs(afterStart - beforeStart);
  if (shift === 0) {
    return { shift: 0, cls: 0, rating: 'Tốt (từ 0,10 trở xuống)' };
  }

  const beforeVis = Math.max(0, beforeEnd - beforeStart);
  const afterVis = Math.max(0, afterEnd - afterStart);
  const overlapStart = Math.max(beforeStart, afterStart);
  const overlapEnd = Math.min(beforeEnd, afterEnd);
  const overlap = Math.max(0, overlapEnd - overlapStart);
  const unionH = beforeVis + afterVis - overlap;

  const impact = unionH / VIEWPORT_H;
  const distance = shift / Math.max(VIEWPORT_W, VIEWPORT_H);
  const cls = impact * distance;
  const rating =
    cls <= 0.1
      ? 'Tốt (từ 0,10 trở xuống)'
      : cls <= 0.25
        ? 'Cần cải thiện (0,10 đến 0,25)'
        : 'Kém (trên 0,25)';
  return { shift, cls, rating };
}

const cases = [
  ['Không giữ chỗ (0 px lên 360 px)     ', 0],
  ['Vòng xoay nhỏ (64 px lên 360 px)    ', 64],
  ['Khung xương ngắn (240 px lên 360 px)', 240],
  ['Khung xương khớp (360 px lên 360 px)', 360],
];

console.log('\n=== Độ nhảy bố cục trên màn hình 390 x 844 px ===');
for (const [label, h] of cases) {
  const r = calcCls(h);
  console.log(
    `${label} | nhảy ${String(r.shift).padStart(3)} px | CLS ${fmtDec(r.cls, 3)} | ${r.rating}`
  );
}
