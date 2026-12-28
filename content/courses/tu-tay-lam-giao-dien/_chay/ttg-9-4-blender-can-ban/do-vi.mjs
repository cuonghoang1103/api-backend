import fs from 'node:fs';

const html = fs.readFileSync('tep/loi-giai.html', 'utf8');
const raw = html.match(/HOUSE\s*(\{[\s\S]*?\})<\/code>/)[1];
const data = JSON.parse(raw);
const byName = (n) => data.parts.find((p) => p.name === n);
const vn = (x, d = 2) => Number(x).toFixed(d).replace('.', ',');

const walls = byName('Walls');
const roof = byName('Roof front');
const door = byName('Door');
const chimney = byName('Chimney');
const wallH = 2.2;
const ratio = walls.size[0] / wallH;
const slopeDeg = Math.round(Math.atan2(walls.high - wallH, walls.size[1] / 2) * 180 / Math.PI);
const overhangEach = (roof.size[0] - walls.size[0]) / 2;
const doorPct = (door.size[2] / wallH) * 100;
const chimOver = chimney.high - roof.high;
const mats = new Set(data.parts.map((p) => p.material).filter(Boolean)).size;
const bevels = data.parts.filter((p) => p.bevel).length;
const camDist = Math.hypot(13.5, -17.5, 10.5 - 1.5);

console.log([
  `Tỷ lệ rộng trên cao của tường mặt tiền: ${vn(ratio, 2)} lần (${vn(walls.size[0], 1)} m chia ${vn(wallH, 1)} m).`,
  `Độ dốc hai mái so với mặt ngang: ${slopeDeg} độ.`,
  `Độ đua mái mỗi bên đầu hồi: ${vn(overhangEach, 2)} m (tấm mái rộng ${vn(roof.size[0], 1)} m trên tường ${vn(walls.size[0], 1)} m).`,
  `Chiều cao cửa so với bức tường mặt tiền: ${vn(doorPct, 1)}% (${vn(door.size[2], 1)} m trên ${vn(wallH, 1)} m).`,
  `Đầu ống khói nhô cao hơn đỉnh tấm mái: ${vn(chimOver, 2)} m.`,
  `Tổng số khối trong cảnh: ${data.parts.length} khối, dùng ${mats} vật liệu và vát mép ${bevels} khối nhà.`,
  `Máy ảnh đứng cách tâm nhà ${vn(camDist, 2)} m với tiêu cự ${Math.round(data.camera.lens)} mm và góc cúi ${vn(data.camera.tilt, 1)} độ.`
].join('\n'));
