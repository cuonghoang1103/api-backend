// chay/3.mjs — Simulate the .theme-dark vs Tailwind .dark mismatch bug and measure contrast.
// Run: node chay/3.mjs

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = relLum(a);
  const l2 = relLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// Scenario: <html class="theme-dark"> activates CSS variables (--bg: #14181a),
// while Tailwind has class-based dark mode enabled and looks for ".dark" so dark:text-slate-100 never matches.
const htmlClasses = new Set(['theme-dark']);

function resolveBroken() {
  const bg = htmlClasses.has('theme-dark') ? '#14181a' : '#f7f6f2';
  const text = htmlClasses.has('dark') ? '#f1f5f9' : '#1d2320'; // dark: never matched!
  return { bg, text, ratio: contrast(text, bg) };
}

function resolveFixed() {
  const bg = htmlClasses.has('theme-dark') ? '#14181a' : '#f7f6f2';
  const text = htmlClasses.has('theme-dark') ? '#e6eae8' : '#1d2320'; // semantic token / synced selector
  return { bg, text, ratio: contrast(text, bg) };
}

const b = resolveBroken();
const f = resolveFixed();

console.log(`HTML class: .theme-dark (Tailwind listens for .dark)`);
console.log(`Broken (dark: missed)    text ${b.text} on ${b.bg} -> ${b.ratio.toFixed(2)}:1  [FAIL]`);
console.log(`Fixed  (semantic token)  text ${f.text} on ${f.bg} -> ${f.ratio.toFixed(2)}:1  [PASS]`);
