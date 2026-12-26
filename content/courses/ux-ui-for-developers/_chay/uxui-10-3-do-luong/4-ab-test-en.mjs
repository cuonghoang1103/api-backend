// chay/4-ab-test-en.mjs — Two-proportion z-test showing why small A/B samples mislead
const fi = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function erfc(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const ans = t * Math.exp(
    -z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
    t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 +
    t * (-0.82215223 + t * 0.17087277))))))))
  );
  return x >= 0 ? ans : 2 - ans;
}

function abTest(label, convA, nA, convB, nB) {
  const pA = convA / nA;
  const pB = convB / nB;
  const pPool = (convA + convB) / (nA + nB);
  const se = Math.sqrt(pPool * (1 - pPool) * (1 / nA + 1 / nB));
  const z = (pB - pA) / se;
  const pValue = erfc(Math.abs(z) / Math.SQRT2);
  const verdict = pValue < 0.05
    ? 'significant (p < 0.05)'
    : 'not significant (not enough evidence to rule out chance)';
  console.log(`${label} A ${(pA * 100).toFixed(1)}% (${fi(convA)}/${fi(nA)}) vs B ${(pB * 100).toFixed(1)}% (${fi(convB)}/${fi(nB)}) | z=${z.toFixed(2)}, p=${pValue.toFixed(4)} | ${verdict}`);
}

abTest('Day 1 (n=60 per arm):    ', 6, 60, 10, 60);
abTest('Day 14 (n=2,000 per arm):', 200, 2000, 260, 2000);
