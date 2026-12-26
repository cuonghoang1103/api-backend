// chay/1-task-metrics-vi.mjs — Tỉ lệ hoàn thành, khoảng tin cậy Wilson 95% và thời gian thao tác
const sessions = [
  { user: 'U01', status: 'pass', seconds: 34 },
  { user: 'U02', status: 'pass', seconds: 41 },
  { user: 'U03', status: 'pass', seconds: 38 },
  { user: 'U04', status: 'partial', seconds: 67 },
  { user: 'U05', status: 'pass', seconds: 45 },
  { user: 'U06', status: 'fail', seconds: 19 },
  { user: 'U07', status: 'pass', seconds: 39 },
  { user: 'U08', status: 'pass', seconds: 245 },
  { user: 'U09', status: 'pass', seconds: 44 },
  { user: 'U10', status: 'pass', seconds: 42 },
];

const fm = (n, d = 1) => n.toFixed(d).replace('.', ',');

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

const passTimes = sessions.filter((s) => s.status === 'pass').map((s) => s.seconds).sort((a, b) => a - b);
const mean = passTimes.reduce((a, b) => a + b, 0) / passTimes.length;
const mid = Math.floor(passTimes.length / 2);
const median = passTimes.length % 2 ? passTimes[mid] : (passTimes[mid - 1] + passTimes[mid]) / 2;
const geoMean = Math.exp(passTimes.reduce((sum, t) => sum + Math.log(t), 0) / passTimes.length);

const ci5 = wilsonCI(4, 5);
const ci30 = wilsonCI(24, 30);

console.log(`Tỉ lệ hoàn thành chặt:        ${strictPass}/${sessions.length} (${fm((strictPass / sessions.length) * 100)}%)`);
console.log(`Tỉ lệ tính điểm thành phần:   ${fm(weightedScore)}/${sessions.length} (${fm((weightedScore / sessions.length) * 100)}%)`);
console.log(`Thời gian các ca xong (giây): ${passTimes.join(', ')}`);
console.log(`Trung bình cộng:              ${fm(mean)} giây (bị kéo lên bởi một ca 245 giây)`);
console.log(`Trung vị:                     ${fm(median)} giây`);
console.log(`Trung bình nhân:              ${fm(geoMean)} giây`);
console.log(`Mức 80% với n = 5  (4/5):     khoảng tin cậy 95% từ ${fm(ci5[0] * 100)}% tới ${fm(ci5[1] * 100)}%`);
console.log(`Mức 80% với n = 30 (24/30):   khoảng tin cậy 95% từ ${fm(ci30[0] * 100)}% tới ${fm(ci30[1] * 100)}%`);
