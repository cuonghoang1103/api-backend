// chay/2-reflow-bang-nav.mjs
// Measures horizontal overflow at narrow viewports (including WCAG 1.4.10 Reflow at 320 CSS px)
// for navigation bars, flex rows without min-width: 0, and wide data tables.

const pad = (s, n) => String(s).padEnd(n, ' ');
const padL = (s, n) => String(s).padStart(n, ' ');

// 1. Mobile navigation: 80px logo + 6 desktop links (each ~84px + 12px gap) vs 4 bottom tabs vs drawer trigger
const logoW = 80;
const desktopLinks = 6;
const linkMinW = 84;
const navGap = 12;
const navPad = 32;
const desktopNavNeeded = logoW + desktopLinks * linkMinW + desktopLinks * navGap + navPad;

console.log('Navigation width check (80px logo + 6 links x 84px + gaps + 32px padding = ' + desktopNavNeeded + 'px):');
for (const vw of [320, 390, 640, 768]) {
  const overflow = Math.max(0, desktopNavNeeded - vw);
  const tab4W = Math.floor(vw / 4);
  const tab6W = Math.floor(vw / 6);
  const navStatus = overflow > 0 ? `OVERFLOW +${overflow}px` : 'fits';
  console.log(
    `  ${padL(vw, 4)}px  logo + 6 links: ${pad(navStatus, 15)} | 4 bottom tabs: ${tab4W}px ea | 6 bottom tabs: ${tab6W}px ea`
  );
}

// 2. Wide 5-column data table (minimum readable column widths sum to 640px)
// Columns: Order ID (96) + Customer (160) + Course (176) + Status (100) + Total (108) = 640px
const colWidths = [96, 160, 176, 100, 108];
const tableMinW = colWidths.reduce((a, b) => a + b, 0);

console.log('');
console.log('5-column table (min total ' + tableMinW + 'px) inside viewport with 32px padding:');
for (const vw of [320, 390, 768, 1280]) {
  const inner = vw - 32;
  const pageOverflowBroken = Math.max(0, tableMinW - inner);
  const priorityColsW = colWidths[0] + colWidths[2] + colWidths[4]; // ID + Course + Total = 380px
  const priorityOverflow = Math.max(0, priorityColsW - inner);
  console.log(
    `  ${padL(vw, 4)}px (inner ${padL(inner, 4)}px)  unwrapped: +${padL(pageOverflowBroken, 3)}px page overflow | scroll-wrap: 0px page overflow | card-stack: 0px | 3-col priority: +${padL(priorityOverflow, 2)}px`
  );
}

// 3. WCAG 1.4.10 Reflow math: desktop width / zoom factor = effective CSS viewport width
console.log('');
console.log('Effective CSS viewport width when zooming a 1280px desktop window:');
for (const zoom of [100, 200, 300, 400]) {
  const cssPx = Math.round(1280 / (zoom / 100));
  const note = zoom === 400 ? ' <- WCAG 1.4.10 AA Reflow target' : '';
  console.log(`  1280px at ${padL(zoom, 3)}% zoom = ${padL(cssPx, 4)} CSS px${note}`);
}
