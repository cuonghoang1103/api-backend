// chay/1-resolve-vi.mjs — Truy vết chuỗi token 3 tầng W3C DTCG 2025.10 qua chế độ Sáng, Tối và Teal
// và tính tỉ lệ tương phản WCAG 2.x theo độ sáng tương đối.

const srgb = (hex) => ({
  colorSpace: 'srgb',
  components: [1, 3, 5].map((i) => Number((parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3))),
  hex,
});
const px = (value) => ({ value, unit: 'px' });

const tokens = {
  primitive: {
    color: {
      blue: {
        300: { $value: srgb('#93c5fd'), $type: 'color' },
        500: { $value: srgb('#3b82f6'), $type: 'color' },
        600: { $value: srgb('#2563eb'), $type: 'color' },
        700: { $value: srgb('#1d4ed8'), $type: 'color' },
      },
      teal: {
        300: { $value: srgb('#5eead4'), $type: 'color' },
        700: { $value: srgb('#0f766e'), $type: 'color' },
        800: { $value: srgb('#115e59'), $type: 'color' },
      },
      neutral: {
        0: { $value: srgb('#ffffff'), $type: 'color' },
        50: { $value: srgb('#f8fafc'), $type: 'color' },
        900: { $value: srgb('#0f172a'), $type: 'color' },
        950: { $value: srgb('#020617'), $type: 'color' },
      },
    },
    spacing: {
      3: { $value: px(12), $type: 'dimension' },
      4: { $value: px(16), $type: 'dimension' },
    },
  },
  semantic: {
    light: {
      color: {
        bgSurface: { $value: '{primitive.color.neutral.0}', $type: 'color' },
        textPrimary: { $value: '{primitive.color.neutral.900}', $type: 'color' },
        actionPrimary: { $value: '{primitive.color.blue.600}', $type: 'color' },
        actionPrimaryHover: { $value: '{primitive.color.blue.700}', $type: 'color' },
        textOnAction: { $value: '{primitive.color.neutral.0}', $type: 'color' },
      },
    },
    dark: {
      color: {
        bgSurface: { $value: '{primitive.color.neutral.900}', $type: 'color' },
        textPrimary: { $value: '{primitive.color.neutral.50}', $type: 'color' },
        actionPrimary: { $value: '{primitive.color.blue.300}', $type: 'color' },
        actionPrimaryHover: { $value: '{primitive.color.blue.500}', $type: 'color' },
        textOnAction: { $value: '{primitive.color.neutral.950}', $type: 'color' },
      },
    },
    rebrandTealLight: {
      color: {
        bgSurface: { $value: '{primitive.color.neutral.0}', $type: 'color' },
        textPrimary: { $value: '{primitive.color.neutral.900}', $type: 'color' },
        actionPrimary: { $value: '{primitive.color.teal.700}', $type: 'color' },
        actionPrimaryHover: { $value: '{primitive.color.teal.800}', $type: 'color' },
        textOnAction: { $value: '{primitive.color.neutral.0}', $type: 'color' },
      },
    },
  },
  component: {
    button: {
      primary: {
        bg: { $value: '{semantic.color.actionPrimary}', $type: 'color' },
        bgHover: { $value: '{semantic.color.actionPrimaryHover}', $type: 'color' },
        text: { $value: '{semantic.color.textOnAction}', $type: 'color' },
        paddingX: { $value: '{primitive.spacing.4}', $type: 'dimension' },
      },
    },
  },
};

function getByPath(root, dotPath, mode) {
  const parts = dotPath.split('.');
  if (parts[0] === 'semantic') {
    parts.splice(1, 0, mode);
  }
  let cur = root;
  for (const p of parts) cur = cur?.[p];
  return cur;
}

function traceToken(dotPath, mode) {
  const chain = [dotPath];
  let node = getByPath(tokens, dotPath, mode);
  while (node && typeof node.$value === 'string' && /^\{.+\}$/.test(node.$value)) {
    const ref = node.$value.slice(1, -1);
    chain.push(ref);
    node = getByPath(tokens, ref, mode);
  }
  chain.push(node.$value.hex ?? `${node.$value.value}${node.$value.unit}`);
  return chain;
}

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

const soVi = (n) => n.toFixed(2).replace('.', ',');

for (const [label, mode] of [
  ['Nền sáng (Xanh) ', 'light'],
  ['Nền tối  (Xanh) ', 'dark'],
  ['Nền sáng (Teal) ', 'rebrandTealLight'],
]) {
  const bgChain = traceToken('component.button.primary.bg', mode);
  const fgChain = traceToken('component.button.primary.text', mode);
  const ratio = contrast(bgChain.at(-1), fgChain.at(-1));
  const status = ratio >= 4.5 ? 'đạt chuẩn AA' : 'chưa đạt AA';
  console.log(`${label} ${bgChain.join(' → ')}`);
  console.log(`                 chữ ${fgChain.at(-1)} trên nền ${bgChain.at(-1)}: ${soVi(ratio)}:1 (${status})`);
}
