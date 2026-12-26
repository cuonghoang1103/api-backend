// chay/1-ma-tran-bien-the-vi.mjs
// So sánh prop cờ boolean với ma trận biến thể enum ngữ nghĩa trên component Button.

const boolFlags = ['isPrimary', 'isSecondary', 'isDanger', 'isOutline', 'isSmall'];
const totalBoolStates = 1 << boolFlags.length;

let validBool = 0;
let conflictingTone = 0;
let missingTone = 0;
let redundantOutline = 0;

for (let mask = 0; mask < totalBoolStates; mask++) {
  const on = (name) => Boolean(mask & (1 << boolFlags.indexOf(name)));
  const tones = [on('isPrimary'), on('isSecondary'), on('isDanger')].filter(Boolean).length;
  const outline = on('isOutline');

  if (tones > 1) {
    conflictingTone++;
  } else if (tones === 0 && !outline) {
    missingTone++;
  } else if (tones === 1 && outline && on('isPrimary')) {
    redundantOutline++;
  } else {
    validBool++;
  }
}

const variants = ['primary', 'secondary', 'destructive', 'ghost'];
const sizes = ['sm', 'md', 'lg'];
const totalEnumStates = variants.length * sizes.length;

const pctBroken = (((totalBoolStates - validBool) / totalBoolStates) * 100).toFixed(1).replace('.', ',');

console.log('Prop boolean (5 cờ: isPrimary, isSecondary, isDanger, isOutline, isSmall)');
console.log(`  tổng số tổ hợp:       ${totalBoolStates}`);
console.log(`  xung đột tông màu:    ${conflictingTone}  (ví dụ isPrimary + isDanger)`);
console.log(`  thiếu tông màu:       ${missingTone}   (không chọn cờ nào)`);
console.log(`  mơ hồ kiểu viền:      ${redundantOutline}   (isPrimary + isOutline)`);
console.log(`  trạng thái hợp lý:    ${validBool}  (${pctBroken}% tổ hợp bị lỗi hoặc mơ hồ)`);
console.log('');
console.log('Ma trận enum (variant: 4 vai trò x size: 3 cỡ)');
console.log(`  tổng số tổ hợp:       ${totalEnumStates}  (${variants.join(', ')} x ${sizes.join(', ')})`);
console.log('  tổ hợp lỗi:           0   (0,0% hỏng nhờ kiểm kiểu)');
