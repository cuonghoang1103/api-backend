// chay/1-breakpoint.mjs
// Calculates content-driven breakpoints: estimated characters per line and card grid columns.
// Uses standard Node only; deterministic output.

const padL = (s, n) => String(s).padStart(n, ' ');

const charPx = 7.8;
const minCard = 240;
const gap = 16;

console.log('Viewport  Pad  Content  Est. line   240px cards  Card width');
console.log('-----------------------------------------------------------');
for (const vw of [320, 390, 528, 620, 640, 1024, 1280]) {
  const sidePad = vw < 640 ? 16 : 24;
  const content = vw - sidePad * 2;
  const exactChars = content / charPx;
  const chars = Math.round(exactChars);
  const cols = Math.max(1, Math.floor((content + gap) / (minCard + gap)));
  const cardW = Math.floor((content - gap * (cols - 1)) / cols);
  const flag = chars > 75 ? ' (>75)' : '';
  console.log(
    `${padL(vw, 4)} px  ${padL(sidePad, 2)}px  ${padL(content, 4)} px  ${padL(chars, 3)} chars   ${cols} col${cols > 1 ? 's' : ' '}      ${padL(cardW, 4)} px${flag}`
  );
}

console.log('');
console.log(`75-char threshold (75 x ${charPx}px + 32px pad): ${Math.ceil(75 * charPx + 32)}px (~620px)`);
console.log('Grid flips (min card 240px, gap 16px):');
for (const cols of [2, 3, 4]) {
  const needed = cols * minCard + (cols - 1) * gap;
  const sidePad = needed + 32 < 640 ? 16 : 24;
  const minVw = needed + sidePad * 2;
  console.log(`  ${cols - 1}->${cols} cols: ${needed}px content -> min-width: ${minVw}px (${(minVw / 16).toFixed(2)}rem)`);
}
