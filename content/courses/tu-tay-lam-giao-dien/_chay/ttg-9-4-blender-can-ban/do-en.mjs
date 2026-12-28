import fs from 'node:fs';

const html = fs.readFileSync('tep/loi-giai.html', 'utf8');
const raw = html.match(/HOUSE\s*(\{[\s\S]*?\})<\/code>/)[1];
const data = JSON.parse(raw);
const byName = (n) => data.parts.find((p) => p.name === n);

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
  `Front wall width-to-height ratio: ${ratio.toFixed(2)} (${walls.size[0].toFixed(1)} m over ${wallH.toFixed(1)} m).`,
  `Roof pitch angle from the horizontal: ${slopeDeg} degrees.`,
  `Gable roof overhang on each side: ${overhangEach.toFixed(2)} m (${roof.size[0].toFixed(1)} m roof over ${walls.size[0].toFixed(1)} m wall).`,
  `Door height share of the front wall: ${doorPct.toFixed(1)}% (${door.size[2].toFixed(1)} m over ${wallH.toFixed(1)} m).`,
  `Chimney height above the roof slab peak: ${chimOver.toFixed(2)} m.`,
  `Scene totals: ${data.parts.length} mesh parts, ${mats} distinct materials, and ${bevels} beveled architectural parts.`,
  `Camera sits ${camDist.toFixed(2)} m from the house centre with an ${Math.round(data.camera.lens)} mm lens tilted ${data.camera.tilt.toFixed(1)} degrees.`
].join('\n'));
