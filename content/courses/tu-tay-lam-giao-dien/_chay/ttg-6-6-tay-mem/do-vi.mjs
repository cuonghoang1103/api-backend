// Tính toạ độ, độ võng và chiều khuỷu tay của Kibi (bản tiếng Việt).
const MAX_REACH = 74;
const BEND_FACTOR = 0.72;
const OUT_X = 0.8;
const OUT_Y = 0.6;
const TORSO_LEFT = 108;
const TORSO_RIGHT = 212;

const fmt = (n, d = 1) => n.toFixed(d).replace('.', ',');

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

console.log(`Nét sáng 13 đơn vị dịch (-1,5; -1,5): biên xa nhất ${fmt(litReach, 2)} đơn vị, vẫn nằm gọn trong bán kính 9 đơn vị của nét bóng.`);
console.log(`Khung mở đầu và kết thúc khi vẫy (tiến độ 0) tại (254; 158): khoảng cách vai tới bàn tay ${fmt(waveOpen.dist)} đơn vị, độ kéo khuỷu ${fmt(waveOpen.bend)} đơn vị, điểm điều khiển Q ở (${fmt(waveOpen.cx)}; ${fmt(waveOpen.cy)}), độ cong giữa đường ${fmt(waveOpen.bulge)} đơn vị, chiều dài đường cong ${fmt(waveOpen.arcLen)} đơn vị.`);
console.log(`Đỉnh vẫy rộng nhất (tiến độ 0,625): bàn tay ở (${fmt(wavePeakPt.x)}; ${fmt(wavePeakPt.y)}), điểm điều khiển Q ở (${fmt(wavePeak.cx)}; ${fmt(wavePeak.cy)}), độ cong giữa đường ${fmt(wavePeak.bulge)} đơn vị.`);
console.log(`Tay phải nghỉ ở (224; 248) dùng vuông góc ngây thơ: tâm khuỷu lún sâu ${fmt(naiveCutRight)} đơn vị vào trong thân (x = ${fmt(restRight.naiveMidX)} so với mép thân 212).`);
console.log(`Cùng tư thế nghỉ đó dùng hướng (0,8; 0,6): tâm khuỷu nằm ngoài mép thân ${fmt(safeClearRight)} đơn vị (x = ${fmt(restRight.curveMidX)}), chiều dài đường cong ${fmt(restRight.arcLen)} đơn vị.`);
console.log(`Tay trái nghỉ ở (92; 248): vuông góc ngây thơ lấn vào thân ${fmt(naiveCutLeft)} đơn vị, còn hướng (-0,8; 0,6) giữ khuỷu cách mép trái ${fmt(safeClearLeft)} đơn vị về phía ngoài.`);
