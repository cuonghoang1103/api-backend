// chay/3-en.mjs — Detect hardcoded colour drift vs single-source tokens
const repoBefore = {
  'Navbar.css': 'background: #1d4ed8; color: #ffffff;',
  'PricingCard.css': 'border-color: #1e40af; color: #2563eb;',
  'CheckoutBtn.css': 'background: #1d4ed8; box-shadow: 0 0 0 2px #3b82f6;'
};

const repoAfter = {
  'Navbar.css': 'background: var(--brand-primary); color: var(--text-on-brand);',
  'PricingCard.css': 'border-color: var(--brand-primary); color: var(--brand-primary);',
  'CheckoutBtn.css': 'background: var(--brand-primary); outline: 2px solid var(--brand-primary);'
};

function scan(label, files) {
  const hexes = [];
  const vars = [];
  for (const [file, css] of Object.entries(files)) {
    for (const m of css.matchAll(/#[0-9a-fA-F]{6}\b/g)) hexes.push(`${file}:${m[0]}`);
    for (const m of css.matchAll(/var\(--[a-z0-9-]+\)/g)) vars.push(m[0]);
  }
  const uniqueHex = new Set(hexes.map((x) => x.split(':')[1]));
  console.log(
    `${label.padEnd(15)} | hardcoded hex: ${String(hexes.length).padStart(2)} (${uniqueHex.size} distinct) | token vars: ${vars.length}`
  );
}

scan('Before (manual)', repoBefore);
scan('After (synced)', repoAfter);
