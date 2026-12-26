// Tính bẫy kế thừa line-height và ước lượng số ký tự mỗi dòng ở 16px (bản tiếng Việt)
const bodyPx = 16;
const h1Px = 36;
const phay = (n, d) => n.toFixed(d).replace('.', ',');

const inheritedFromPercent = bodyPx * 1.5;
const inheritedFromUnitless = h1Px * 1.5;

console.log('Kế thừa line-height trên h1 (36px) đặt trong body (16px):');
console.log(`  body { line-height: 150% }: h1 nhận ${inheritedFromPercent}px (tỉ lệ ${phay(inheritedFromPercent / h1Px, 2)}, các dòng đè lên nhau)`);
console.log(`  body { line-height: 1.5  }: h1 nhận ${inheritedFromUnitless}px (tỉ lệ ${phay(inheritedFromUnitless / h1Px, 2)}, an toàn; đặt riêng h1 là 1,2 sẽ thành ${phay(h1Px * 1.2, 1)}px)`);
console.log('');
console.log('Ước lượng số ký tự mỗi dòng ở cỡ 16px (bề rộng chữ trung bình khoảng 0,5em, tức 8px):');
const widths = [320, 440, 520, 600, 960, 1200];
for (const w of widths) {
  const chars = Math.round(w / (bodyPx * 0.5));
  const status = chars < 45 ? 'quá hẹp' : chars <= 75 ? 'đẹp, trong khung 45 đến 75' : 'quá rộng';
  console.log(`  rộng ${String(w).padStart(4)}px: khoảng ${String(chars).padStart(3)} ký tự mỗi dòng (${status})`);
}
