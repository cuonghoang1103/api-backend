// chay/3-vi.mjs — Kiểm tra độ đối xứng Sáng/Tối và bí danh trong tokens.json
import fs from 'node:fs';

const tokens = JSON.parse(fs.readFileSync(process.argv[2] ?? 'chay/tokens.json', 'utf8'));
const lightKeys = Object.keys(tokens.semantic.light);
const darkKeys = Object.keys(tokens.semantic.dark);
const missingDark = lightKeys.filter((k) => !darkKeys.includes(k)).length;
const missingLight = darkKeys.filter((k) => !lightKeys.includes(k)).length;

let brokenAliases = 0;
for (const mode of ['light', 'dark']) {
  for (const alias of Object.values(tokens.semantic[mode])) {
    if (!tokens.primitive.color[alias]) brokenAliases++;
  }
}

const offGrid = Object.values(tokens.primitive.space).filter((px) => px % 4 !== 0).length;
const ok = !brokenAliases && !missingDark && !missingLight && !offGrid;

console.log(`Màu nguyên thuỷ : ${Object.keys(tokens.primitive.color).length}`);
console.log(`Khoá ngữ nghĩa  : ${lightKeys.length} bản sáng, ${darkKeys.length} bản tối`);
console.log(`Khớp khoá 1-1   : thiếu ở tối = ${missingDark}, thiếu ở sáng = ${missingLight}`);
console.log(`Bí danh hỏng    : ${brokenAliases}`);
console.log(`Khoảng lệch 4px : ${offGrid}`);
console.log(`Kết luận        : ${ok ? 'sẵn sàng bàn giao' : 'cần sửa lại'}`);
