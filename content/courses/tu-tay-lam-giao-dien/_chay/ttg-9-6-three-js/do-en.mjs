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

console.log(`Camera distance to the house target: ${dist.toFixed(2)} units.`);
console.log(`Visible span in a 16:10 frame at ${fov} degrees: ${visW.toFixed(2)} wide by ${visH.toFixed(2)} tall; the 8.4-unit ground disc fills ${fillPct.toFixed(1)}% of the width.`);
console.log(`Maximum polar angle: ${polarDeg.toFixed(1)} degrees, stopping ${marginDeg.toFixed(1)} degrees above the ground plane.`);
console.log(`Damping factor ${damping.toFixed(2)} at 60 frames per second: glide drops below 5% after ${settleFrames} frames, or ${settleSec.toFixed(2)} seconds.`);
console.log(`An 880 by 550 CSS-pixel canvas capped at ratio ${dprCap} renders ${(px2 / 1e6).toFixed(2)} million pixels, ${ratio3to2.toFixed(2)} times lighter than leaving it at ratio 3.`);
