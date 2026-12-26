// chay/3-dtcg-to-css-vi.mjs — Bộ kiểm tra và sinh CSS tối giản cho W3C DTCG 2025.10
// Chỉ dùng thư viện chuẩn: kiểm tra kế thừa $type, kiểu màu/kích thước 2025.10,
// phát hiện alias đứt hoặc trỏ vòng, rồi xuất biến CSS.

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
        $description: 'Màu nhấn tương tác chính',
      },
      textOnAction: {
        $value: '{primitive.color.neutral.0}',
        $description: 'Màu chữ nằm trên nền actionPrimary',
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
      errors.push(`Giá trị màu DTCG 2025.10 không hợp lệ tại ${name}`);
      return '';
    }
    if (typeof val.hex === 'string') return val.hex;
    return `color(${val.colorSpace} ${val.components.join(' ')})`;
  }
  if (type === 'dimension') {
    if (!val || typeof val !== 'object' || typeof val.value !== 'number' || !['px', 'rem'].includes(val.unit)) {
      errors.push(`Giá trị kích thước DTCG 2025.10 không hợp lệ tại ${name}`);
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
    if (!entry.type) errors.push(`Thiếu $type tại ${name}`);
    const seen = new Set([name]);
    let cur = entry.value;
    while (typeof cur === 'string' && /^\{.+\}$/.test(cur)) {
      const target = cur.slice(1, -1);
      if (seen.has(target)) { errors.push(`Alias trỏ vòng: ${[...seen, target].join(' → ')}`); break; }
      if (!tokenMap.has(target)) { errors.push(`Alias đứt tại ${name}: ${cur}`); break; }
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
console.log(`Đã kiểm tra ${map.size} token: ${errors.length} lỗi`);
console.log(css);
