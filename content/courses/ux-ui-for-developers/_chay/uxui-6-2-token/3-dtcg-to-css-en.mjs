// chay/3-dtcg-to-css-en.mjs — Minimal W3C DTCG 2025.10 validator & CSS compiler
// Standard library only: validates $type inheritance, DTCG 2025.10 color/dimension values,
// catches broken/circular aliases, and emits CSS custom properties.

const doc = {
  primitive: {
    color: {
      $type: 'color',
      blue: {
        600: { $value: { colorSpace: 'srgb', components: [0.145, 0.388, 0.922], hex: '#2563eb' } },
      },
      neutral: {
        0: { $value: { colorSpace: 'srgb', components: [1, 1, 1], hex: '#ffffff' } },
      },
    },
    spacing: { $type: 'dimension', 4: { $value: { value: 16, unit: 'px' } } },
    radius: { $type: 'dimension', md: { $value: { value: 8, unit: 'px' } } },
  },
  semantic: {
    color: {
      $type: 'color',
      actionPrimary: {
        $value: '{primitive.color.blue.600}',
        $description: 'Main interactive accent',
      },
      textOnAction: {
        $value: '{primitive.color.neutral.0}',
        $description: 'Text drawn on top of actionPrimary',
      },
    },
  },
  component: {
    button: {
      primaryBg: { $value: '{semantic.color.actionPrimary}', $type: 'color' },
      primaryText: { $value: '{semantic.color.textOnAction}', $type: 'color' },
      paddingX: { $value: '{primitive.spacing.4}', $type: 'dimension' },
      radius: { $value: '{primitive.radius.md}', $type: 'dimension' },
    },
  },
};

function flatten(obj, prefix = [], inheritedType = null, out = new Map()) {
  const groupType = obj.$type ?? inheritedType;
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith('$')) continue;
    const nextPath = [...prefix, key];
    if (val && typeof val === 'object' && '$value' in val) {
      out.set(nextPath.join('.'), { value: val.$value, type: val.$type ?? groupType });
    } else if (val && typeof val === 'object') {
      flatten(val, nextPath, groupType, out);
    }
  }
  return out;
}

function toCssVar(dotPath) {
  return '--' + dotPath.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/\./g, '-').toLowerCase();
}

function formatLiteral(type, val, name, errors) {
  if (type === 'color') {
    if (!val || typeof val !== 'object' || !val.colorSpace || !Array.isArray(val.components)) {
      errors.push(`Invalid DTCG 2025.10 color value on ${name}`);
      return '';
    }
    if (typeof val.hex === 'string') return val.hex;
    return `color(${val.colorSpace} ${val.components.join(' ')})`;
  }
  if (type === 'dimension') {
    if (!val || typeof val !== 'object' || typeof val.value !== 'number' || !['px', 'rem'].includes(val.unit)) {
      errors.push(`Invalid DTCG 2025.10 dimension value on ${name}`);
      return '';
    }
    return `${val.value}${val.unit}`;
  }
  return String(val);
}

function validateAndEmit(tokenMap) {
  const errors = [];
  const lines = [':root {'];
  for (const [name, entry] of tokenMap.entries()) {
    if (!entry.type) errors.push(`Missing $type on ${name}`);
    const seen = new Set([name]);
    let cur = entry.value;
    while (typeof cur === 'string' && /^\{.+\}$/.test(cur)) {
      const target = cur.slice(1, -1);
      if (seen.has(target)) { errors.push(`Circular alias: ${[...seen, target].join(' -> ')}`); break; }
      if (!tokenMap.has(target)) { errors.push(`Broken alias on ${name}: ${cur}`); break; }
      seen.add(target);
      cur = tokenMap.get(target).value;
    }
    const isAlias = typeof entry.value === 'string' && /^\{.+\}$/.test(entry.value);
    const cssVal = isAlias
      ? `var(${toCssVar(entry.value.slice(1, -1))})`
      : formatLiteral(entry.type, entry.value, name, errors);
    lines.push(`  ${toCssVar(name)}: ${cssVal};`);
  }
  lines.push('}');
  return { errors, css: lines.join('\n') };
}

const map = flatten(doc);
const { errors, css } = validateAndEmit(map);
console.log(`Validated ${map.size} tokens: ${errors.length} errors`);
console.log(css);
