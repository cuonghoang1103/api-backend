// chay/1-vi.mjs — Biên dịch token JSON DTCG thành biến CSS và khối @theme cho Tailwind v4
const tokens = {
  color: {
    teal: {
      600: { $value: '#0f6e56', $type: 'color' },
      400: { $value: '#6fd0ae', $type: 'color' }
    },
    neutral: {
      0: { $value: '#ffffff', $type: 'color' },
      50: { $value: '#f7f6f2', $type: 'color' },
      100: { $value: '#e9ecea', $type: 'color' },
      800: { $value: '#1c2225', $type: 'color' },
      900: { $value: '#1d2320', $type: 'color' },
      950: { $value: '#14181a', $type: 'color' }
    }
  },
  space: {
    4: { $value: '16px', $type: 'dimension' }
  },
  radius: {
    md: { $value: '8px', $type: 'dimension' }
  },
  semantic: {
    light: {
      surface: { page: { $value: '{color.neutral.50}', $type: 'color' } },
      text: {
        primary: { $value: '{color.neutral.900}', $type: 'color' },
        onBrand: { $value: '{color.neutral.0}', $type: 'color' }
      },
      brand: { primary: { $value: '{color.teal.600}', $type: 'color' } }
    },
    dark: {
      surface: { page: { $value: '{color.neutral.800}', $type: 'color' } },
      text: {
        primary: { $value: '{color.neutral.100}', $type: 'color' },
        onBrand: { $value: '{color.neutral.950}', $type: 'color' }
      },
      brand: { primary: { $value: '{color.teal.400}', $type: 'color' } }
    }
  }
};

function flatten(obj, prefix = [], out = []) {
  for (const [k, v] of Object.entries(obj)) {
    if (v && typeof v === 'object' && '$value' in v) {
      out.push({ path: [...prefix, k], value: v.$value, type: v.$type });
    } else if (v && typeof v === 'object') {
      flatten(v, [...prefix, k], out);
    }
  }
  return out;
}

const toKebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const toCssName = (p) => '--' + p.map(toKebab).join('-');
const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

const { semantic, ...primitives } = tokens;
const prims = flatten(primitives);
const primMap = new Map(prims.map((t) => [t.path.join('.'), t.value]));

const formatRef = (val) => {
  const m = typeof val === 'string' && val.match(/^\{(.+)\}$/);
  if (!m) return val;
  if (!primMap.has(m[1])) throw new Error(`Thiếu token đích cho alias: ${val}`);
  return `var(--${m[1].split('.').map(toKebab).join('-')})`;
};

const resolveHex = (val) => {
  const m = typeof val === 'string' && val.match(/^\{(.+)\}$/);
  return m ? primMap.get(m[1]) : val;
};

const lightSem = flatten(semantic.light);
const darkSem = flatten(semantic.dark);

console.log('/* generated/tokens.css (tự sinh từ JSON, không sửa tay) */');
console.log(':root {');
for (const t of prims) console.log(`  ${toCssName(t.path)}: ${t.value};`);
for (const t of lightSem) {
  console.log(`  ${toCssName(t.path)}: ${formatRef(t.value)};`);
  if (t.type === 'color') {
    console.log(`  ${toCssName(t.path)}-rgb: ${hexToRgb(resolveHex(t.value))};`);
  }
}
console.log('}');
console.log('[data-theme="dark"] {');
for (const t of darkSem) {
  console.log(`  ${toCssName(t.path)}: ${formatRef(t.value)};`);
  if (t.type === 'color') {
    console.log(`  ${toCssName(t.path)}-rgb: ${hexToRgb(resolveHex(t.value))};`);
  }
}
console.log('}');
console.log('');
console.log('/* Cầu nối @theme cho Tailwind v4 */');
console.log('@theme inline {');
for (const t of lightSem) {
  console.log(`  --color-${t.path.map(toKebab).join('-')}: var(${toCssName(t.path)});`);
}
console.log('  --spacing-card: var(--space-4);');
console.log('  --radius-card: var(--radius-md);');
console.log('}');
