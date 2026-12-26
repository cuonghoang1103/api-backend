// chay/2-en.mjs — Compare a centered web layout vs a 3-pane desktop layout at 1440x900 (EN)
const viewport = { w: 1440, h: 900 };

const webLayout = {
  name: 'Web layout in desktop window',
  usedWidth: 760,
  chromeTop: 72 + 56,
  chromeBottom: 24,
  rowHeight: 84,
  panes: 1,
};

const desktopLayout = {
  name: 'Desktop 3-pane workspace',
  usedWidth: 240 + 520 + 680,
  chromeTop: 44,
  chromeBottom: 28,
  rowHeight: 36,
  panes: 3,
};

const pad = (s, n) => String(s).padEnd(n);
const rpad = (s, n) => String(s).padStart(n);

console.log(`Viewport: ${viewport.w}x${viewport.h} px`);
console.log('Assumptions: web 84 px rows (128 px header+hero, 24 px footer); desktop 36 px rows (44 px toolbar, 28 px status)');
console.log(
  pad('layout', 29) +
  rpad('usedW', 8) +
  rpad('empty%', 8) +
  rpad('listH', 7) +
  rpad('rowH', 6) +
  rpad('rows', 5) +
  rpad('panes', 6)
);

const results = [];
for (const l of [webLayout, desktopLayout]) {
  const emptyPct = (((viewport.w - l.usedWidth) / viewport.w) * 100).toFixed(1);
  const listH = viewport.h - l.chromeTop - l.chromeBottom;
  const rows = Math.floor(listH / l.rowHeight);
  results.push({ ...l, emptyPct, listH, rows });
  console.log(
    pad(l.name, 29) +
    rpad(`${l.usedWidth} px`, 8) +
    rpad(`${emptyPct}%`, 8) +
    rpad(`${listH} px`, 7) +
    rpad(`${l.rowHeight} px`, 6) +
    rpad(rows, 5) +
    rpad(l.panes, 6)
  );
}

const ratio = (results[1].rows / results[0].rows).toFixed(1);
console.log(`Visible rows ratio: ${ratio}x more rows above the fold (mostly from 36 px vs 84 px row height), plus sidebar and detail open at once.`);
