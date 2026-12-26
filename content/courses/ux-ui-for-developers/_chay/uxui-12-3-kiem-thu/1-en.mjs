// chay/1-en.mjs — Compute Nielsen's 5-user discovery curve: 1 - (1 - L)^n
// Standard assumption from Jakob Nielsen (2000, nngroup.com): L = 0.31
const L = 0.31;
const rawPct = (n) => (1 - Math.pow(1 - L, n)) * 100;

console.log('Nielsen model: P(found) = 1 - (1 - L)^n with L = 0.31');
console.log('-----------------------------------------------------');
for (const n of [1, 3, 5, 8, 10, 15]) {
  const p = rawPct(n).toFixed(1).padStart(5);
  const marginal = (n === 1 ? rawPct(1) : rawPct(n) - rawPct(n - 1)).toFixed(1);
  console.log(
    `n = ${String(n).padStart(2)} users : ${p}% expected found (+${marginal.padStart(4)}% from the last user)`
  );
}

// Compare spending 10 participants in 1 round vs 2 rounds of 5
const oneRound10 = rawPct(10);
const round1of5 = rawPct(5);
const remainingAfterR1 = 100 - round1of5;
const foundInR2of5 = remainingAfterR1 * (round1of5 / 100);
const totalTwoRounds = round1of5 + foundInR2of5;

console.log('');
console.log('Same budget of 10 users:');
console.log(`1 round  x 10 users : ~${oneRound10.toFixed(1)}% found, 0 fixes verified`);
console.log(`2 rounds x  5 users : ~${round1of5.toFixed(1)}% found in R1, fixed, then R2 verifies fixes and catches ~${foundInR2of5.toFixed(1)}% more (~${totalTwoRounds.toFixed(1)}% total)`);
