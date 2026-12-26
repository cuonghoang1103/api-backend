// chay/1-en.mjs — Audit safe-area overlap, hit targets, and edge-gesture collisions (EN)
const devices = [
  { name: 'iPhone (393x852)', w: 393, h: 852, safeTop: 59, safeBottom: 34, minTarget: 44, barH: 56, edgeZones: 'left', edgePx: 20 },
  { name: 'Android (412x915)', w: 412, h: 915, safeTop: 36, safeBottom: 20, minTarget: 48, barH: 56, edgeZones: 'left+right', edgePx: 24 },
];

const pad = (s, n) => String(s).padEnd(n);
const rpad = (s, n) => String(s).padStart(n);

console.log('Safe-area audit (portrait phone, 56 px fixed bottom CTA bar)');
console.log(
  pad('case', 28) +
  rpad('safeTop', 8) +
  rpad('safeBot', 8) +
  rpad('clipped', 8) +
  rpad('freeH', 8) +
  '  status'
);

for (const d of devices) {
  const noEnvFree = d.h - d.safeTop - Math.max(d.barH, d.safeBottom);
  console.log(
    pad(`${d.name}, no env()`, 28) +
    rpad(`${d.safeTop} px`, 8) +
    rpad(`${d.safeBottom} px`, 8) +
    rpad(`${d.safeBottom} px`, 8) +
    rpad(`${noEnvFree} px`, 8) +
    '  Overlaps OS bar'
  );
  const withEnvFree = d.h - d.safeTop - (d.barH + d.safeBottom);
  console.log(
    pad(`${d.name}, with env()`, 28) +
    rpad(`${d.safeTop} px`, 8) +
    rpad(`${d.safeBottom} px`, 8) +
    rpad('0 px', 8) +
    rpad(`${withEnvFree} px`, 8) +
    '  Clear of cutout and home bar'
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
  pad('platform', 21) +
  rpad('btn', 6) +
  rpad('min', 6) +
  rpad('diff', 7) +
  rpad('inset', 6) +
  rpad('edge', 6) +
  '  edge check'
);

for (const t of targets) {
  const diff = btnSize - t.minReq;
  const diffStr = (diff >= 0 ? '+' : '') + diff + ' px';
  const edgeCol = t.edgePx === null ? 'n/a' : `${t.edgePx} px`;
  const edgeRisk = t.edgePx === null
    ? `Note (${t.edgeLabel})`
    : (carouselInset < t.edgePx ? `Collision (${t.edgeLabel})` : `Clear (${t.edgeLabel})`);
  console.log(
    pad(t.name, 21) +
    rpad(`${btnSize} px`, 6) +
    rpad(`${t.minReq} px`, 6) +
    rpad(diffStr, 7) +
    rpad(`${carouselInset} px`, 6) +
    rpad(edgeCol, 6) +
    '  ' + edgeRisk
  );
}
