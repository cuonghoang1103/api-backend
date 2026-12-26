// chay/1-cls-ti-le-en.mjs — Compute exact 2D CLS impact from unreserved vs reserved images
// Uses the WICG Layout Instability draft formula: score = impact_fraction * distance_fraction
// impact_fraction = union area of previous and current rects inside viewport / viewport area
// distance_fraction = max shift distance / max(viewport width, viewport height)

const cases = [
  { name: 'Mobile 390x844 (1 col)', vw: 390, vh: 844, shiftedW: 358, imgW: 358, topY: 72, contentH: 420 },
  { name: 'Desktop 1280x720 (article)', vw: 1280, vh: 720, shiftedW: 720, imgW: 720, topY: 80, contentH: 360 },
];

const ratios = [
  { label: '16:9', w: 16, h: 9 },
  { label: '4:3', w: 4, h: 3 },
];

function computeCls(c, imgH) {
  const prevTop = Math.max(0, c.topY);
  const prevBot = Math.min(c.vh, c.topY + c.contentH);
  const currTop = Math.max(0, c.topY + imgH);
  const currBot = Math.min(c.vh, c.topY + imgH + c.contentH);
  const prevH = Math.max(0, prevBot - prevTop);
  const currH = Math.max(0, currBot - currTop);
  const overlapH = Math.max(0, Math.min(prevBot, currBot) - Math.max(prevTop, currTop));
  const impactedH = prevH + currH - overlapH;
  const impactFraction = (c.shiftedW * impactedH) / (c.vw * c.vh);
  const distanceFraction = imgH / Math.max(c.vw, c.vh);
  return {
    impactFraction,
    distanceFraction,
    cls: impactFraction * distanceFraction,
  };
}

function rating(cls) {
  if (cls <= 0.1) return 'good (<= 0.10)';
  if (cls <= 0.25) return 'needs improvement';
  return 'poor (> 0.25)';
}

console.log('Viewport                    Ratio  Jump     CLS (no ratio)  Rating             CLS (fixed)');
for (const c of cases) {
  for (const r of ratios) {
    const imgH = Math.round((c.imgW * r.h) / r.w);
    const bad = computeCls(c, imgH);
    const good = computeCls(c, 0);
    console.log(
      [
        c.name.padEnd(27),
        r.label.padEnd(6),
        (`${imgH} px`).padEnd(8),
        bad.cls.toFixed(3).padEnd(15),
        rating(bad.cls).padEnd(18),
        good.cls.toFixed(3),
      ].join(' '),
    );
  }
}
