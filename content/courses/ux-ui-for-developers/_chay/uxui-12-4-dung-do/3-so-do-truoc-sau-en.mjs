// chay/3-so-do-truoc-sau-en.mjs — Compare before/after funnel, CWV and sample-size significance
function erfc(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const ans =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t *
                  (0.09678418 +
                    t *
                      (-0.18628806 +
                        t *
                          (0.27886807 +
                            t *
                              (-1.13520398 +
                                t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
    );
  return x >= 0 ? ans : 2 - ans;
}

function twoPropTest(k1, n1, k2, n2) {
  const p1 = k1 / n1;
  const p2 = k2 / n2;
  const pooled = (k1 + k2) / (n1 + n2);
  const se = Math.sqrt(pooled * (1 - pooled) * (1 / n1 + 1 / n2));
  const z = se === 0 ? 0 : (p2 - p1) / se;
  const pValue = erfc(Math.abs(z) / Math.SQRT2);
  return { p1, p2, diffPp: (p2 - p1) * 100, z, pValue };
}

console.log('Sample capstone dataset: 14-day before vs 14-day after (Mon-Sun x2)');
const full = twoPropTest(176, 400, 231, 420);
console.log(
  `  Completion rate:  ${(full.p1 * 100).toFixed(1)}% (176/400) -> ${(full.p2 * 100).toFixed(1)}% (231/420)  [+${full.diffPp.toFixed(1)} pp]`
);
console.log(
  `  Two-prop z-test:  z = ${full.z.toFixed(2)}, p = ${full.pValue.toFixed(4)}  -> ${full.pValue < 0.05 ? 'clear signal (p < 0.05)' : 'could be noise'}`
);

const tiny = twoPropTest(7, 16, 9, 16);
console.log('A +12.5 pp jump on a tiny weekend sample (16 vs 16 sessions):');
console.log(
  `  Completion rate:  ${(tiny.p1 * 100).toFixed(1)}% (7/16) -> ${(tiny.p2 * 100).toFixed(1)}% (9/16)  [+${tiny.diffPp.toFixed(1)} pp]`
);
console.log(
  `  Two-prop z-test:  z = ${tiny.z.toFixed(2)}, p = ${tiny.pValue.toFixed(4)}  -> ${tiny.pValue < 0.05 ? 'clear signal' : 'not reliable yet (wait for more data)'}`
);

const cwv = [
  { name: 'LCP (p75)', before: 3.6, after: 1.8, unit: 's', limit: 2.5 },
  { name: 'INP (p75)', before: 290, after: 120, unit: 'ms', limit: 200 },
  { name: 'CLS (p75)', before: 0.24, after: 0.03, unit: '', limit: 0.1 },
];
console.log('Core Web Vitals (p75 vs web.dev Good thresholds):');
for (const m of cwv) {
  const bStr = m.unit ? `${m.before} ${m.unit}` : `${m.before.toFixed(2)}`;
  const aStr = m.unit ? `${m.after} ${m.unit}` : `${m.after.toFixed(2)}`;
  const lim = m.unit ? `<= ${m.limit} ${m.unit}` : `<= ${m.limit.toFixed(2)}`;
  const state = m.after <= m.limit ? 'GOOD' : 'NEEDS WORK';
  console.log(`  ${m.name.padEnd(11)} ${bStr.padStart(6)} -> ${aStr.padStart(6)}  (target ${lim.padEnd(9)})  ${state}`);
}
