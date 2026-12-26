// Audit component handoff spec: states, WCAG contrast, target size, and annotations.
const STATES = ['default', 'hover', 'focus-visible', 'active', 'disabled', 'loading', 'error'];
const NOTES = ['overflow', 'keyboard', 'errorRecovery', 'responsive'];

const lum = (hex) => {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

const specs = [
  {
    name: 'Before (static mockup)',
    states: ['default', 'disabled'],
    pairs: [
      ['Primary button', '#ffffff', '#0f6e56', 4.5],
      ['Error text', '#e57373', '#ffffff', 4.5],
      ['Helper text', '#9ca3af', '#ffffff', 4.5],
      ['Focus ring', '#cbd5e1', '#ffffff', 3.0],
    ],
    targets: [['Primary button', 342, 36], ['Close icon', 20, 20]],
    notes: [],
  },
  {
    name: 'After (ready for dev)',
    states: STATES,
    pairs: [
      ['Primary button', '#ffffff', '#0f6e56', 4.5],
      ['Error text', '#b42318', '#ffffff', 4.5],
      ['Helper text', '#525866', '#ffffff', 4.5],
      ['Focus ring', '#0f6e56', '#ffffff', 3.0],
    ],
    targets: [['Primary button', 342, 44], ['Close icon', 44, 44]],
    notes: NOTES,
  },
];

for (const s of specs) {
  const missSt = STATES.length - s.states.length;
  const missNt = NOTES.length - s.notes.length;
  const cRes = s.pairs.map(([k, fg, bg, min]) => {
    const r = ratio(fg, bg);
    return { k, r, ok: r >= min };
  });
  const tRes = s.targets.map(([k, w, h]) => ({
    k,
    w,
    h,
    ok: w >= 44 && h >= 44,
    label: w >= 44 && h >= 44 ? 'ok' : w >= 24 && h >= 24 ? 'under 44px touch' : 'below 24px minimum',
  }));
  const gaps = missSt + missNt + cRes.filter((x) => !x.ok).length + tRes.filter((x) => !x.ok).length;
  console.log(`${s.name}: ${gaps === 0 ? 'ready for dev (0 gaps)' : `blocked with ${gaps} gaps`}`);
  console.log(`  States ${s.states.length}/${STATES.length}, notes ${s.notes.length}/${NOTES.length}`);
  console.log('  Contrast: ' + cRes.map((x) => `${x.k} ${x.r.toFixed(2)}:1 (${x.ok ? 'ok' : 'too low'})`).join(', '));
  console.log('  Targets: ' + tRes.map((x) => `${x.k} ${x.w}×${x.h}px (${x.label})`).join(', '));
}
