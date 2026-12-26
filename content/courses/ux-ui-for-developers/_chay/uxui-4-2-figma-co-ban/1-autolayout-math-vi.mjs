// Tính bố cục Auto Layout ngang (Fixed, Hug, Fill và Wrap)
// trên thẻ máy tính (640 px), điện thoại (358 px) và khung hẹp (320 px).

function solveRow({ containerWidth, padding, gap, wrap, items }) {
  const inner = containerWidth - padding * 2;
  const fixedAndHug = items.filter((i) => i.mode !== 'fill');
  const fills = items.filter((i) => i.mode === 'fill');
  const fixedSum = fixedAndHug.reduce((s, i) => s + i.width, 0);
  const gapsOneLine = gap * Math.max(0, items.length - 1);

  if (!wrap) {
    const remaining = inner - fixedSum - gapsOneLine;
    const eachFill = fills.length ? Math.max(0, Math.floor(remaining / fills.length)) : 0;
    const widths = items.map((i) => (i.mode === 'fill' ? Math.max(i.minWidth ?? 0, eachFill) : i.width));
    const totalUsed = widths.reduce((a, b) => a + b, 0) + gapsOneLine;
    return { inner, lines: 1, widths, overflow: Math.max(0, totalUsed - inner) };
  }

  const rows = [];
  let row = [];
  let rowMin = 0;
  for (const item of items) {
    const need = item.mode === 'fill' ? (item.minWidth ?? 120) : item.width;
    const extraGap = row.length > 0 ? gap : 0;
    if (row.length > 0 && rowMin + extraGap + need > inner) {
      rows.push(row);
      row = [item];
      rowMin = need;
    } else {
      row.push(item);
      rowMin += extraGap + need;
    }
  }
  if (row.length) rows.push(row);

  let maxOverflow = 0;
  const widths = [];
  for (const r of rows) {
    const rGaps = gap * Math.max(0, r.length - 1);
    const rFixed = r.filter((i) => i.mode !== 'fill').reduce((s, i) => s + i.width, 0);
    const rFills = r.filter((i) => i.mode === 'fill');
    const eachFill = rFills.length ? Math.max(0, Math.floor((inner - rFixed - rGaps) / rFills.length)) : 0;
    let rUsed = rGaps;
    for (const i of r) {
      const w = i.mode === 'fill' ? Math.max(i.minWidth ?? 0, eachFill) : i.width;
      widths.push(w);
      rUsed += w;
    }
    maxOverflow = Math.max(maxOverflow, Math.max(0, rUsed - inner));
  }
  return { inner, lines: rows.length, widths, overflow: maxOverflow };
}

const cardWidths = [640, 358, 320];
const brokenItems = [
  { mode: 'fixed', width: 44 },
  { mode: 'fixed', width: 320 },
  { mode: 'fixed', width: 120 },
];
const fixedItems = [
  { mode: 'fixed', width: 44 },
  { mode: 'fill', minWidth: 140 },
  { mode: 'hug', width: 112 },
];

console.log('Bản hỏng (tất cả khoá cố định, không xuống dòng, đệm 16 px, khe 12 px):');
for (const w of cardWidths) {
  const r = solveRow({ containerWidth: w, padding: 16, gap: 12, wrap: false, items: brokenItems });
  console.log(`  Khung ${w} px (lòng ${r.inner} px): ${r.widths.join(' + ')} | ${r.lines} dòng | tràn ${r.overflow} px`);
}
console.log('Bản đã sửa (ảnh cố định 44 px, chữ lấp đầy tối thiểu 140 px, nút ôm chữ 112 px, có xuống dòng):');
for (const w of cardWidths) {
  const r = solveRow({ containerWidth: w, padding: 16, gap: 12, wrap: true, items: fixedItems });
  console.log(`  Khung ${w} px (lòng ${r.inner} px): ${r.widths.join(' + ')} | ${r.lines} dòng | tràn ${r.overflow} px`);
}
