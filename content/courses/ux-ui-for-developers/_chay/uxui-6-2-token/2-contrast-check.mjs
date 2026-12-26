// chay/2-contrast-check.mjs — Measure WCAG 1.4.3 contrast failures of 1-tier raw colors
// and compare edit counts in a hypothetical 12-rule stylesheet (raw hex in rules vs 3-tier tokens).

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(hex1, hex2) {
  const l1 = luminance(hex1);
  const l2 = luminance(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const pairs = [
  ['1-tier link   (blue dark)', '#2563eb', '#0f172a'],
  ['3-tier link   (blue dark)', '#93c5fd', '#0f172a'],
  ['1-tier link   (teal dark)', '#0f766e', '#0f172a'],
  ['3-tier link   (teal dark)', '#5eead4', '#0f172a'],
  ['1-tier button (amber)    ', '#ffffff', '#f59e0b'],
  ['3-tier button (amber)    ', '#020617', '#f59e0b'],
];

console.log('=== Contrast audit (WCAG 1.4.3 AA >= 4.50:1) ===');
for (const [label, fg, bg] of pairs) {
  const r = contrast(fg, bg);
  const verdict = r >= 4.5 ? 'PASS' : 'FAIL';
  console.log(`${label}  ${fg} on ${bg}  -> ${r.toFixed(2).padStart(5)}:1  ${verdict}`);
}

// Worked hypothetical 12-rule stylesheet: raw hex written in each rule vs 3-tier tokens
const rules = [
  { name: 'btn-primary', prop: 'background', role: 'actionPrimary', color: 'blue-600' },
  { name: 'btn-primary-hover', prop: 'background', role: 'actionPrimaryHover', color: 'blue-700' },
  { name: 'nav-link-active', prop: 'color', role: 'actionPrimary', color: 'blue-600' },
  { name: 'inline-link', prop: 'color', role: 'actionPrimary', color: 'blue-600' },
  { name: 'tab-indicator', prop: 'border-color', role: 'actionPrimary', color: 'blue-600' },
  { name: 'input-focus', prop: 'outline-color', role: 'actionPrimary', color: 'blue-600' },
  { name: 'checkbox-checked', prop: 'background', role: 'actionPrimary', color: 'blue-600' },
  { name: 'progress-bar', prop: 'background', role: 'actionPrimary', color: 'blue-600' },
  { name: 'badge-info', prop: 'color', role: 'infoAccent', color: 'blue-600' },
  { name: 'chart-series-1', prop: 'stroke', role: 'dataSeries1', color: 'blue-600' },
  { name: 'card-surface', prop: 'background', role: 'bgSurface', color: 'neutral-0' },
  { name: 'card-text', prop: 'color', role: 'textPrimary', color: 'neutral-900' },
];

const brandRules = rules.filter((r) => r.role.startsWith('action'));
const nonBrandBlueTraps = rules.filter((r) => !r.role.startsWith('action') && r.color.startsWith('blue-'));
const brandSemanticTokens = new Set(brandRules.map((r) => r.role)).size;
const darkSemanticTokens = new Set(rules.map((r) => r.role)).size;
const buttonBgRules = rules.filter((r) => r.name === 'btn-primary').length;

console.log('');
console.log('=== Hypothetical 12-rule stylesheet (raw hex in rules vs 3-tier) ===');
const col = (s) => s.padEnd(36);
console.log(`Rebrand primary -> teal  | ${col(`raw hex: ${brandRules.length} rules (${nonBrandBlueTraps.length} non-brand traps)`)} | 3-tier: ${brandSemanticTokens} semantic tokens`);
console.log(`Add dark mode            | ${col(`raw hex: ${rules.length} rules duplicated`)} | 3-tier: 1 theme block (${darkSemanticTokens} tokens)`);
console.log(`Restyle button bg only   | ${col(`raw hex: ${buttonBgRules} rule (ok)`)} | 3-tier: 1 component token`);
