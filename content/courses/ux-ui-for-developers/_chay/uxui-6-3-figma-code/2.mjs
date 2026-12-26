// chay/2.mjs — CI token check: verify aliases and WCAG 2.x AA contrast (4.5:1) across light and dark modes
const primitives = {
  'color.teal.600': '#0f6e56',
  'color.teal.400': '#6fd0ae',
  'color.neutral.0': '#ffffff',
  'color.neutral.50': '#f7f6f2',
  'color.neutral.100': '#e9ecea',
  'color.neutral.800': '#1c2225',
  'color.neutral.900': '#1d2320',
  'color.neutral.950': '#14181a'
};

function luminance(hex) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

function resolve(ref) {
  const m = ref.match(/^\{(.+)\}$/);
  if (!m) return ref;
  return primitives[m[1]] ?? null;
}

const pairs = [
  ['body text / page', 'text.primary', 'surface.page'],
  ['button text / brand', 'text.onBrand', 'brand.primary']
];

const brokenPR = {
  light: {
    'surface.page': '{color.neutral.50}',
    'text.primary': '{color.neutral.900}',
    'brand.primary': '{color.teal.600}',
    'text.onBrand': '{color.neutral.0}'
  },
  dark: {
    'surface.page': '{color.neutral.50}',   // bug 1: forgot to remap dark surface
    'text.primary': '{color.neutral.100}',
    'brand.primary': '{color.teal.400}',
    'text.onBrand': '{color.neutral.0}'     // bug 2: white text kept on light teal
  }
};

const fixedPR = {
  light: brokenPR.light,
  dark: {
    'surface.page': '{color.neutral.800}',
    'text.primary': '{color.neutral.100}',
    'brand.primary': '{color.teal.400}',
    'text.onBrand': '{color.neutral.950}'
  }
};

function audit(label, themes) {
  let failed = 0;
  console.log(`=== ${label} ===`);
  for (const [mode, map] of Object.entries(themes)) {
    for (const [name, fgKey, bgKey] of pairs) {
      const fg = resolve(map[fgKey]);
      const bg = resolve(map[bgKey]);
      const ratio = contrast(fg, bg);
      const ok = ratio >= 4.5;
      if (!ok) failed++;
      console.log(
        `${mode.padEnd(5)} | ${name.padEnd(19)} | ${fg} on ${bg} | ${ratio.toFixed(2)}:1 | ${ok ? 'PASS AA' : 'FAIL AA'}`
      );
    }
  }
  console.log(`Result: ${failed === 0 ? '0 failures (ready to merge)' : `${failed} failures (block PR)`}`);
}

audit('Broken PR', brokenPR);
console.log('');
audit('Fixed PR', fixedPR);
