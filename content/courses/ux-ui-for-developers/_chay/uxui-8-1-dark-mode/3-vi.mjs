// chay/3-vi.mjs — Mô phỏng lỗi lệch lớp .theme-dark với .dark của Tailwind (tiếng Việt).
// Chạy: node chay/3-vi.mjs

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

const fmt = (n) => n.toFixed(2).replace('.', ',');
const htmlClasses = new Set(['theme-dark']);

function resolveBroken() {
  const bg = htmlClasses.has('theme-dark') ? '#14181a' : '#f7f6f2';
  const text = htmlClasses.has('dark') ? '#f1f5f9' : '#1d2320';
  return { bg, text, ratio: contrast(text, bg) };
}

function resolveFixed() {
  const bg = htmlClasses.has('theme-dark') ? '#14181a' : '#f7f6f2';
  const text = htmlClasses.has('theme-dark') ? '#e6eae8' : '#1d2320';
  return { bg, text, ratio: contrast(text, bg) };
}

const b = resolveBroken();
const f = resolveFixed();

console.log('Lớp trên thẻ gốc html: .theme-dark (Tailwind đang chờ lớp .dark)');
console.log(`Lúc lỗi (lớp dark: bị trượt): chữ ${b.text} trên nền ${b.bg} chỉ còn ${fmt(b.ratio)}:1 (rớt AA)`);
console.log(`Sau khi sửa (dùng token ngữ nghĩa): chữ ${f.text} trên nền ${f.bg} đạt ${fmt(f.ratio)}:1 (đạt AA và AAA)`);
