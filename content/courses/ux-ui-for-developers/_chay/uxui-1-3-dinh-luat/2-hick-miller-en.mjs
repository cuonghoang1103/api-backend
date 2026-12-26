// Hick-Hyman Law: bits = log2(n + 1), illustrative T = 200 + 155 * bits (ms)
const a = 200;
const b = 155;

for (const n of [2, 4, 8, 16, 32]) {
  const bits = Math.log2(n + 1);
  const ms = Math.round(a + b * bits);
  console.log(
    `n = ${String(n).padStart(2)} choices   log2(n + 1) = ${bits.toFixed(2)} bits   est. ${ms} ms`
  );
}

// Miller's chunking: same digits, fewer memory chunks
const samples = [
  { label: 'Raw phone ', raw: '0912345678', grouped: '0912 345 678' },
  { label: 'Raw card  ', raw: '4532198476203841', grouped: '4532 1984 7620 3841' },
];
console.log('---');
for (const s of samples) {
  const chunks = s.grouped.split(' ').length;
  console.log(`${s.label} ${s.raw} (${s.raw.length} digits) to ${s.grouped} (${chunks} chunks)`);
}
