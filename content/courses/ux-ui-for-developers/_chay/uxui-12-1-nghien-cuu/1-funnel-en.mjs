const steps = [
  { id: 'S1', name: 'Plan & seat', sessions: 1240, sec: 38 },
  { id: 'S2', name: 'Account & details', sessions: 868, sec: 142 },
  { id: 'S3', name: 'Payment & total', sessions: 312, sec: 54 },
  { id: 'S4', name: 'Confirmed', sessions: 198, sec: 19 },
];
const start = steps[0].sessions;
let worst = { from: '', to: '', drop: 0, lost: 0 };
steps.forEach((s, i) => {
  const pct = ((s.sessions / start) * 100).toFixed(1).padStart(5);
  const head = `${s.id} ${s.name.padEnd(18)} ${String(s.sessions).padStart(4)} (${pct}%)`;
  if (!i) return console.log(`${head}  median ${s.sec}s`);
  const prev = steps[i - 1], lost = prev.sessions - s.sessions, drop = (lost / prev.sessions) * 100;
  if (drop > worst.drop) worst = { from: prev.id, to: s.id, drop, lost };
  console.log(`${head}  drop -${drop.toFixed(1)}% (-${lost})  median ${s.sec}s`);
});
const end = steps.at(-1).sessions;
console.log(`Completion: ${((end / start) * 100).toFixed(1)}% (${end}/${start}) | Biggest leak: ${worst.from} to ${worst.to} (-${worst.drop.toFixed(1)}%, -${worst.lost})`);
