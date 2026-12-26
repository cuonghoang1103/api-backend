// Kiểm tra các khối Unicode và tổ hợp dấu tiếng Việt (NFC so với NFD)
const baseVowels = ['a', 'ă', 'â', 'e', 'ê', 'i', 'o', 'ô', 'ơ', 'u', 'ư', 'y'];
const tones = ['', '\u0300', '\u0301', '\u0309', '\u0303', '\u0323']; // ngang, huyền, sắc, hỏi, ngã, nặng

const blocks = {
  'Basic Latin (U+0000-007F)': 0,
  'Latin-1 Supplement (U+0080-00FF)': 0,
  'Latin Extended-A (U+0100-017F)': 0,
  'Latin Extended-B (U+0180-024F)': 0,
  'Latin Extended Additional (U+1E00-1EFF)': 0,
};

function classify(ch) {
  const cp = ch.codePointAt(0);
  if (cp <= 0x007f) return 'Basic Latin (U+0000-007F)';
  if (cp <= 0x00ff) return 'Latin-1 Supplement (U+0080-00FF)';
  if (cp <= 0x017f) return 'Latin Extended-A (U+0100-017F)';
  if (cp <= 0x024f) return 'Latin Extended-B (U+0180-024F)';
  if (cp >= 0x1e00 && cp <= 0x1eff) return 'Latin Extended Additional (U+1E00-1EFF)';
  return 'Other';
}

const allLetters = [];
for (const v of baseVowels) {
  for (const t of tones) {
    const lower = (v + t).normalize('NFC');
    const upper = lower.toUpperCase().normalize('NFC');
    allLetters.push(lower, upper);
  }
}
allLetters.push('đ', 'Đ');

const nonAscii = allLetters.filter((ch) => ch.codePointAt(0) > 0x7f);
for (const ch of allLetters) {
  blocks[classify(ch)] = (blocks[classify(ch)] || 0) + 1;
}

console.log(`Vietnamese vowel-tone forms + d-stroke: ${allLetters.length} glyphs (${nonAscii.length} non-ASCII)`);
for (const [name, count] of Object.entries(blocks)) {
  if (count > 0) console.log(`  ${name.padEnd(42)} ${String(count).padStart(3)} glyphs`);
}
console.log('');
console.log('NFC (precomposed) vs NFD (decomposed) code units:');
for (const sample of ['Tiếng Việt', 'Người dùng', 'Ngưỡng cửa']) {
  const nfc = sample.normalize('NFC');
  const nfd = sample.normalize('NFD');
  console.log(`  "${sample}" -> NFC: ${nfc.length} units, NFD: ${nfd.length} units`);
}
