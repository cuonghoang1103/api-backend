// Tính bẫy kế thừa line-height và ước lượng số ký tự mỗi dòng ở 16px
const bodyPx = 16;
const h1Px = 36;

const inheritedFromPercent = bodyPx * 1.5; // 150% -> tính thành 24px rồi mới kế thừa
const inheritedFromUnitless = h1Px * 1.5;  // 1.5  -> kế thừa hệ số, tự nhân với 36px

console.log('Line-height inheritance on h1 (36px) inside body (16px):');
console.log(`  body { line-height: 150% } -> h1 gets ${inheritedFromPercent}px (ratio ${(inheritedFromPercent / h1Px).toFixed(2)} -> lines collide)`);
console.log(`  body { line-height: 1.5  } -> h1 gets ${inheritedFromUnitless}px (ratio ${(inheritedFromUnitless / h1Px).toFixed(2)} -> safe, override h1 to 1.2 = ${(h1Px * 1.2).toFixed(1)}px)`);
console.log('');
console.log('Estimated characters per line at 16px (avg glyph width ~0.5em = 8px):');
const widths = [320, 440, 520, 600, 960, 1200];
for (const w of widths) {
  const chars = Math.round(w / (bodyPx * 0.5));
  const status = chars < 45 ? 'too narrow' : chars <= 75 ? 'ideal (45-75)' : 'too wide';
  console.log(`  width ${String(w).padStart(4)}px -> ~${String(chars).padStart(3)} chars/line  [${status}]`);
}
