// chay/2-reflow-bang-nav-en.mjs
// Measures horizontal overflow at narrow viewports (including WCAG 1.4.10 Reflow at 320 CSS px)
// for navigation bars, wide data tables, and browser zoom math.

const pad = (s, n) => String(s).padEnd(n, ' ');
const padL = (s, n) => String(s).padStart(n, ' ');

// 1. Mobile navigation: 80px logo + 6 desktop links (84px + 12px gap each) + 32px padding
const logoW = 80;
const desktopLinks = 6;
const linkMinW = 84;
const navGap = 12;
const navPad = 32;
const desktopNavNeeded = logoW + desktopLinks * linkMinW + desktopLinks * navGap + navPad;

console.log('Navigation width check (80 px logo + 6 links x 84 px + gaps + 32 px padding = ' + desktopNavNeeded + ' px):');
for (const vw of [320, 390, 640, 768]) {
  const overflow = Math.max(0, desktopNavNeeded - vw);
  const tab4W = Math.floor(vw / 4);
  const tab6W = Math.floor(vw / 6);
  const navStatus = overflow > 0 ? `overflow +${overflow} px` : 'fits';
  console.log(
    `  ${padL(vw, 4)} px  logo + 6 links: ${pad(navStatus, 16)} | 4 bottom tabs: ${padL(tab4W, 3)} px ea | 6 bottom tabs: ${padL(tab6W, 3)} px ea`
  );
}

// 2. Wide 5-column data table (minimum readable column widths sum to 640 px)
// Columns: Order ID (96) + Customer (160) + Course (176) + Status (100) + Total (108) = 640 px
const colWidths = [96, 160, 176, 100, 108];
const tableMinW = colWidths.reduce((a, b) => a + b, 0);

console.log('');
console.log('5-column table (min total ' + tableMinW + ' px) inside viewport with 32 px padding:');
for (const vw of [320, 390, 768]) {
  const inner = vw - 32;
  const pageOverflowBroken = Math.max(0, tableMinW - inner);
  const priorityColsW = colWidths[0] + colWidths[2] + colWidths[4]; // 380 px
  const priorityOverflow = Math.max(0, priorityColsW - inner);
  const brokenStr = pageOverflowBroken > 0 ? `+${padL(pageOverflowBroken, 3)} px` : '   0 px';
  const prioStr = priorityOverflow > 0 ? `+${padL(priorityOverflow, 2)} px` : '  0 px';
  console.log(
    `  ${padL(vw, 4)} px (inner ${padL(inner, 3)} px)  unwrapped: ${brokenStr} overflow | scroll-wrap: 0 px overflow | card-stack: 0 px | 3-col priority: ${prioStr}`
  );
}

// 3. WCAG 1.4.10 Reflow math: desktop width / zoom factor = effective CSS viewport width
console.log('');
console.log('Effective CSS viewport width when zooming a 1280 px desktop window:');
for (const zoom of [100, 200, 300, 400]) {
  const cssPx = Math.round(1280 / (zoom / 100));
  const note = zoom === 400 ? ' (WCAG 1.4.10 AA Reflow target)' : '';
  console.log(`  1280 px at ${padL(zoom, 3)}% zoom equals ${padL(cssPx, 4)} CSS px${note}`);
}
