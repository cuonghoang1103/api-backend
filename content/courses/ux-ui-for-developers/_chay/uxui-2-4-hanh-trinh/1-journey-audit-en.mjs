// Aggregate 5 observed student booking sessions across 5 journey stages (EN).
const stages = [
  { id: 1, name: 'Trigger',     emotions: [1, 1, 1, 1, 1],    timesSec: [15, 20, 20, 25, 20],     stuck: 0, dropped: 0 },
  { id: 2, name: 'Find slot',   emotions: [-2, -1, 0, -1, 0], timesSec: [95, 115, 130, 110, 145], stuck: 5, dropped: 1 },
  { id: 3, name: 'Enter 4 IDs', emotions: [-2, -2, -1, -1],   timesSec: [80, 90, 100, 120],       stuck: 4, dropped: 2 },
  { id: 4, name: 'Confirm',     emotions: [-1, 0],            timesSec: [40, 50],                 stuck: 2, dropped: 0 },
  { id: 5, name: 'Check-in',    emotions: [1, 1],             timesSec: [25, 35],                 stuck: 0, dropped: 0 },
];

const median = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const totalUsers = 5;
let totalMedianSec = 0;
let totalDropped = 0;
let trough = null;

console.log('Stage              Reached  AvgEmotion   MedianTime   Stuck   Dropped');
for (const st of stages) {
  const reached = st.emotions.length;
  const avg = st.emotions.reduce((a, b) => a + b, 0) / reached;
  const med = median(st.timesSec);
  totalMedianSec += med;
  totalDropped += st.dropped;
  if (!trough || avg < trough.avg) trough = { id: st.id, name: st.name, avg };
  const sign = avg > 0 ? '+' : '';
  console.log(
    `${st.id}. ${st.name.padEnd(13)}  ${(reached + '/5').padStart(7)}  ${(sign + avg.toFixed(1)).padStart(10)}   ${(med + 's').padStart(10)}   ${(st.stuck + '/5').padStart(5)}   ${(st.dropped + '/5').padStart(7)}`
  );
}

const completed = totalUsers - totalDropped;
console.log('---');
console.log(`Emotional trough : Stage ${trough.id} (${trough.name}) at ${trough.avg.toFixed(1)}`);
console.log(`Total median time: ${totalMedianSec}s (${(totalMedianSec / 60).toFixed(1)} min)`);
console.log(`Completion rate  : ${completed}/${totalUsers} (${Math.round((completed / totalUsers) * 100)}%)`);
