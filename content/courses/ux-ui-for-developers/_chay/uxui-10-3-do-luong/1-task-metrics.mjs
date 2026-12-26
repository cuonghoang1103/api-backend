// chay/1-task-metrics.mjs — Task success rate, Wilson 95% CI, and task time (mean vs median vs geometric mean)
const sessions = [
  { user: 'U01', status: 'pass', seconds: 34 },
  { user: 'U02', status: 'pass', seconds: 41 },
  { user: 'U03', status: 'pass', seconds: 38 },
  { user: 'U04', status: 'partial', seconds: 67 },
  { user: 'U05', status: 'pass', seconds: 45 },
  { user: 'U06', status: 'fail', seconds: 19 },   // gave up early!
  { user: 'U07', status: 'pass', seconds: 39 },
  { user: 'U08', status: 'pass', seconds: 245 },  // got lost looking for coupon box
  { user: 'U09', status: 'pass', seconds: 44 },
  { user: 'U10', status: 'pass', seconds: 42 },
];

function wilsonCI(successes, n, z = 1.96) {
  const p = successes / n;
  const denom = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / denom;
  return [Math.max(0, center - half), Math.min(1, center + half)];
}

const strictPass = sessions.filter((s) => s.status === 'pass').length;
const weightedScore = sessions.reduce(
  (sum, s) => sum + (s.status === 'pass' ? 1 : s.status === 'partial' ? 0.5 : 0),
  0
);

// Measure time ONLY on completed tasks (exclude fails so early dropouts don't look "fast")
const passTimes = sessions.filter((s) => s.status === 'pass').map((s) => s.seconds).sort((a, b) => a - b);
const mean = passTimes.reduce((a, b) => a + b, 0) / passTimes.length;
const mid = Math.floor(passTimes.length / 2);
const median = passTimes.length % 2 ? passTimes[mid] : (passTimes[mid - 1] + passTimes[mid]) / 2;
const geoMean = Math.exp(passTimes.reduce((sum, t) => sum + Math.log(t), 0) / passTimes.length);

const ci5 = wilsonCI(4, 5);
const ci30 = wilsonCI(24, 30);

console.log(`Strict success:   ${strictPass}/${sessions.length} (${((strictPass / sessions.length) * 100).toFixed(1)}%)`);
console.log(`Weighted success: ${weightedScore}/${sessions.length} (${((weightedScore / sessions.length) * 100).toFixed(1)}%)`);
console.log(`Pass times (s):   ${passTimes.join(', ')}`);
console.log(`Arithmetic mean:  ${mean.toFixed(1)} s  (pulled up by one 245 s outlier)`);
console.log(`Median:           ${median.toFixed(1)} s`);
console.log(`Geometric mean:   ${geoMean.toFixed(1)} s`);
console.log(`80% at n=5  (4/5)   -> 95% CI: ${(ci5[0] * 100).toFixed(1)}% to ${(ci5[1] * 100).toFixed(1)}%`);
console.log(`80% at n=30 (24/30) -> 95% CI: ${(ci30[0] * 100).toFixed(1)}% to ${(ci30[1] * 100).toFixed(1)}%`);
