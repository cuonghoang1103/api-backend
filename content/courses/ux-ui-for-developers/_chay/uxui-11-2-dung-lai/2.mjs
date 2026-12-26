// Box-by-box height & token budget: eyeballed values vs mapped values (includes 2px border + 4px footer mt)
const spec = { padding: 24, gap: 12, titleH: 26, bodyH: 48, buttonH: 44, radius: 12 };
const before = { padding: 16, gap: 8, titleH: 28, bodyH: 44, buttonH: 36, radius: 8 };
const after = { padding: 24, gap: 12, titleH: 26, bodyH: 48, buttonH: 44, radius: 12 };

const totalH = (m) => 2 + m.padding * 2 + 24 + m.titleH + m.bodyH + 4 + m.buttonH + m.gap * 3;
function run(label, b) {
  const bugs = Object.keys(spec).filter((k) => Math.abs(b[k] - spec[k]) >= 4);
  const dh = totalH(b) - totalH(spec);
  const sign = dh > 0 ? `+${dh}` : `${dh}`;
  console.log(`${label}: pad ${b.padding}px, gap ${b.gap}px, btn ${b.buttonH}px, rad ${b.radius}px`);
  console.log(`  totalH ${totalH(b)}px vs spec ${totalH(spec)}px (${sign}px) · bugs>=4px: ${bugs.length} [${bugs.join(', ') || 'none'}]`);
}
run('Before (eyeballed)', before);
run('After  (overlay QA)', after);
