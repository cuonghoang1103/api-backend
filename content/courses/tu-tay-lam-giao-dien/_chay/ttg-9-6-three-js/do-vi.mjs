import fs from 'node:fs';

const src = fs.readFileSync('tep/loi-giai.html', 'utf8');
const num = (re) => {
  const m = src.match(re);
  if (!m) throw new Error('Missing pattern: ' + re);
  return m.slice(1).map(Number);
};

const [fov] = num(/PerspectiveCamera\(\s*([0-9.]+)/);
const [cx, cy, cz] = num(/camera\.position\.set\(\s*([0-9.-]+)\s*,\s*([0-9.-]+)\s*,\s*([0-9.-]+)/);
const [tx, ty, tz] = num(/targetPos\s*=\s*new THREE\.Vector3\(\s*([0-9.-]+)\s*,\s*([0-9.-]+)\s*,\s*([0-9.-]+)/);
const [dprCap] = num(/Math\.min\(window\.devicePixelRatio,\s*([0-9.]+)\)/);
const [damping] = num(/controls\.dampingFactor\s*=\s*([0-9.]+)/);
const [polarFrac] = num(/controls\.maxPolarAngle\s*=\s*Math\.PI\s*\*\s*([0-9.]+)/);

const dist = Math.hypot(cx - tx, cy - ty, cz - tz);
const visH = 2 * dist * Math.tan(((fov / 2) * Math.PI) / 180);
const visW = visH * (16 / 10);
const discWidth = 8.4;
const fillPct = (discWidth / visW) * 100;
const polarDeg = polarFrac * 180;
const marginDeg = 90 - polarDeg;
const settleFrames = Math.ceil(Math.log(0.05) / Math.log(1 - damping));
const settleSec = settleFrames / 60;
const px2 = (880 * dprCap) * (550 * dprCap);
const px3 = (880 * 3) * (550 * 3);
const ratio3to2 = px3 / px2;

const vi = (n, d = 2) => n.toFixed(d).replace('.', ',');

console.log(`Khoảng cách từ máy ảnh tới tâm nhà: ${vi(dist)} đơn vị.`);
console.log(`Vùng nhìn thấy ở khung 16:10 với góc ${fov} độ: rộng ${vi(visW)}, cao ${vi(visH)} đơn vị; đĩa đất 8,4 đơn vị chiếm ${vi(fillPct, 1)} % bề ngang.`);
console.log(`Góc chúc tối đa: ${vi(polarDeg, 1)} độ, dừng cao hơn mặt đất ${vi(marginDeg, 1)} độ.`);
console.log(`Độ cản ${vi(damping)} ở 60 khung hình mỗi giây: tốc độ trôi giảm dưới 5 % sau ${settleFrames} khung hình, tức ${vi(settleSec)} giây.`);
console.log(`Khung 880 × 550 điểm CSS khi chặn mật độ ở mức ${dprCap}: vẽ ${vi(px2 / 1e6)} triệu điểm ảnh, nhẹ hơn ${vi(ratio3to2)} lần so với để mức 3.`);
