// chay/1.mjs — Audit safe-area overlap, hit targets, and edge-gesture collisions
const devices = [
  { name: 'iPhone (393x852)', w: 393, h: 852, safeTop: 59, safeBottom: 34, minTarget: 44, barH: 56, edgeZones: 'left', edgePx: 20 },
  { name: 'Android (412x915)', w: 412, h: 915, safeTop: 36, safeBottom: 20, minTarget: 48, barH: 56, edgeZones: 'left+right', edgePx: 24 },
];

const pad = (s, n) => String(s).padEnd(n);
const rpad = (s, n) => String(s).padStart(n);

console.log('Safe-area audit (portrait phone, 56 px fixed bottom CTA bar)');
console.log(
  pad('case', 30) +
  rpad('safeTop', 9) +
  rpad('safeBot', 9) +
  rpad('clipped', 9) +
  rpad('freeH', 9) +
  '  status'
);

for (const d of devices) {
  const noEnvFree = d.h - d.safeTop - Math.max(d.barH, d.safeBottom);
  console.log(
    pad(`${d.name}, no env()`, 30) +
    rpad(`${d.safeTop} px`, 9) +
    rpad(`${d.safeBottom} px`, 9) +
    rpad(`${d.safeBottom} px`, 9) +
    rpad(`${noEnvFree} px`, 9) +
    '  FAIL (bottom bar overlaps OS bar)'
  );
  const withEnvFree = d.h - d.safeTop - (d.barH + d.safeBottom);
  console.log(
    pad(`${d.name}, with env()`, 30) +
    rpad(`${d.safeTop} px`, 9) +
    rpad(`${d.safeBottom} px`, 9) +
    rpad('0 px', 9) +
    rpad(`${withEnvFree} px`, 9) +
    '  PASS (clear of cutout & home bar)'
  );
}

console.log('');
console.log('Hit-target & edge-swipe check (36 px web button, 8 px carousel edge inset)');
const targets = [
  { name: 'iOS (HIG)', minReq: 44, edgePx: 20, edgeLabel: 'left back-swipe' },
  { name: 'Android (Material 3)', minReq: 48, edgePx: 24, edgeLabel: 'left & right back' },
  { name: 'Web (WCAG 2.2 AA)', minReq: 24, edgePx: null, edgeLabel: 'mobile browsers also edge-swipe back' },
];
const btnSize = 36;
const carouselInset = 8;

console.log(
  pad('platform', 22) +
  rpad('btn', 7) +
  rpad('min', 7) +
  rpad('diff', 8) +
  rpad('inset', 8) +
  rpad('edge', 8) +
  '  edge check'
);

for (const t of targets) {
  const diff = btnSize - t.minReq;
  const diffStr = (diff >= 0 ? '+' : '') + diff + ' px';
  const edgeCol = t.edgePx === null ? 'n/a' : `${t.edgePx} px`;
  const edgeRisk = t.edgePx === null
    ? `NOTE (${t.edgeLabel})`
    : (carouselInset < t.edgePx ? `COLLISION (${t.edgeLabel})` : `CLEAR (${t.edgeLabel})`);
  console.log(
    pad(t.name, 22) +
    rpad(`${btnSize} px`, 7) +
    rpad(`${t.minReq} px`, 7) +
    rpad(diffStr, 8) +
    rpad(`${carouselInset} px`, 8) +
    rpad(edgeCol, 8) +
    '  ' + edgeRisk
  );
}
