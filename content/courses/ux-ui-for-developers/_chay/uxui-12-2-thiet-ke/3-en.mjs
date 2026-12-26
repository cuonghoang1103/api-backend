// chay/3-en.mjs — Validate 3-layer design tokens from JSON and print parity report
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

console.log(`Primitive colors: ${Object.keys(tokens.primitive.color).length}`);
console.log(`Semantic keys   : ${lightKeys.length} light, ${darkKeys.length} dark`);
console.log(`Key parity      : missingDark=${missingDark}, missingLight=${missingLight}`);
console.log(`Broken aliases  : ${brokenAliases}`);
console.log(`Off-4px spacing : ${offGrid}`);
console.log(`Status          : ${ok ? 'ready for handoff' : 'fix required'}`);
