// Theoretical upper-bound count of cards below the viewport at the top of a vertical feed
// (browsers still render cards inside a proximity buffer around the viewport).
const viewportHeight = 900;
const cardHeight = 260;
const gap = 16;
const pitch = cardHeight + gap;

for (const total of [20, 100, 200, 500]) {
  const totalHeight = total * cardHeight + (total - 1) * gap;
  const visible = Math.min(total, Math.ceil((viewportHeight + gap) / pitch));
  const offscreen = total - visible;
  const skippedPct = ((offscreen / total) * 100).toFixed(1);
  console.log(
    `${String(total).padStart(3)} cards | total height ${String(totalHeight).padStart(7)} px | ` +
    `in viewport: ${String(visible).padStart(2)} | below viewport (est.): ${String(offscreen).padStart(3)} (${skippedPct}%)`
  );
}
