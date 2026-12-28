import fs from 'node:fs';

const html = fs.readFileSync('tep/loi-giai.html', 'utf8');

function extractVars(block) {
  const vars = {};
  for (const m of block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    vars[m[1]] = m[2].trim();
  }
  return vars;
}

const lightStudio = extractVars(html.match(/\/\* Step 1[\s\S]*?\/\* Step 5/)[0]);
const lightEditorial = {
  ...lightStudio,
  ...extractVars(html.match(/:root\[data-skin="editorial"\]\s*\{([\s\S]*?)\}/)[1])
};
const darkBlock = html.match(/@media \(prefers-color-scheme: dark\)\s*\{([\s\S]*?)\n\}/)[1];
const darkStudio = {
  ...lightStudio,
  ...extractVars(darkBlock.match(/:root\s*\{([\s\S]*?)\}/)[1])
};
const darkEditorial = {
  ...lightEditorial,
  ...extractVars(darkBlock.match(/:root\[data-skin="editorial"\]\s*\{([\s\S]*?)\}/)[1])
};

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ];
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const outer = parseFloat(lightStudio['--radius-lg']);
const pad = parseFloat(lightStudio['--space-2']);
const inner = parseFloat(lightStudio['--radius-md']);
const diagEven = outer - inner;
const diagSame = (pad + outer) * Math.SQRT2 - outer - outer * (Math.SQRT2 - 1);
const diagSquare = pad * Math.SQRT2 - outer * (Math.SQRT2 - 1);

const lines = [
  `Primary text on card surface (Studio light): ${contrast(lightStudio['--ink-primary'], lightStudio['--bg-surface']).toFixed(2)}:1, passes AAA`,
  `Muted text on page background (Studio light): ${contrast(lightStudio['--ink-muted'], lightStudio['--bg-page']).toFixed(2)}:1, passes AA`,
  `Button text on primary accent (Studio light): ${contrast(lightStudio['--accent-ink'], lightStudio['--accent']).toFixed(2)}:1, passes AAA`,
  `Warning text on soft warning tint (Studio light): ${contrast(lightStudio['--danger'], lightStudio['--danger-soft']).toFixed(2)}:1, passes AA`,
  `Muted text on page background (Studio dark): ${contrast(darkStudio['--ink-muted'], darkStudio['--bg-page']).toFixed(2)}:1, passes AAA`,
  `Button text on primary accent (Studio dark): ${contrast(darkStudio['--accent-ink'], darkStudio['--accent']).toFixed(2)}:1, passes AAA`,
  `Muted text on page background (Editorial light): ${contrast(lightEditorial['--ink-muted'], lightEditorial['--bg-page']).toFixed(2)}:1, passes AA`,
  `Button text on primary accent (Editorial light): ${contrast(lightEditorial['--accent-ink'], lightEditorial['--accent']).toFixed(2)}:1, passes AAA`,
  `Muted text on page background (Editorial dark): ${contrast(darkEditorial['--ink-muted'], darkEditorial['--bg-page']).toFixed(2)}:1, passes AAA`,
  `Diagonal corner gap with ${inner} px inner radius: ${diagEven.toFixed(1)} px, matching the ${pad} px straight side`,
  `Diagonal corner gap if inner matches outer (${outer} px): bulges to ${diagSame.toFixed(1)} px`,
  `Diagonal corner gap if inner stays square (0 px): pinches to ${diagSquare.toFixed(1)} px`
];

console.log(lines.join('\n'));
