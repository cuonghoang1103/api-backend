// chay/2-en.mjs — Triage Round 1 usability findings and compare Round 1 vs Round 2 metrics
const issuesR1 = [
  { id: 'I1', area: 'Checkout CTA', desc: 'Missed muted "Continue" button', severity: 4, freq: 4 },
  { id: 'I2', area: 'Fee summary', desc: 'Surprised by VAT added only on final step', severity: 4, freq: 5 },
  { id: 'I3', area: 'Coupon input', desc: 'Invalid code failed silently with no reason', severity: 3, freq: 3 },
  { id: 'I4', area: 'Plan switch', desc: 'No way to change plan without browser Back', severity: 3, freq: 4 },
  { id: 'I5', area: 'Footer links', desc: 'Asked if FAQ link works in prototype', severity: 1, freq: 1 },
];

const scored = issuesR1
  .map((x) => ({
    ...x,
    score: x.severity * x.freq,
    action: x.severity === 4 || x.severity * x.freq >= 9 ? 'Fix before R2' : 'Defer to backlog',
  }))
  .sort((a, b) => b.score - a.score);

console.log('Round 1 triage (priority = severity x frequency, max 4 x 5 = 20)');
console.log('ID  Sev  Freq  Score  Decision          Issue');
for (const x of scored) {
  console.log(
    `${x.id}   ${x.severity}    ${x.freq}/5   ${String(x.score).padStart(2)}    ${x.action.padEnd(16)}  ${x.desc}`
  );
}

// Per-participant task logs (3 tasks in capstone checkout flow)
const round1 = [
  { task: 'T1 Choose plan',   runs: [{ status: 'pass', sec: 18 }, { status: 'pass', sec: 22 }, { status: 'hesitate', sec: 31 }, { status: 'pass', sec: 19 }, { status: 'pass', sec: 24 }] },
  { task: 'T2 Apply coupon',  runs: [{ status: 'fail', sec: 95 }, { status: 'hesitate', sec: 68 }, { status: 'fail', sec: 84 }, { status: 'fail', sec: 90 }, { status: 'hesitate', sec: 61 }] },
  { task: 'T3 Confirm & pay', runs: [{ status: 'fail', sec: 72 }, { status: 'fail', sec: 64 }, { status: 'hesitate', sec: 58 }, { status: 'pass', sec: 41 }, { status: 'fail', sec: 77 }] },
];

const round2 = [
  { task: 'T1 Choose plan',   runs: [{ status: 'pass', sec: 16 }, { status: 'pass', sec: 19 }, { status: 'pass', sec: 20 }, { status: 'pass', sec: 17 }, { status: 'pass', sec: 21 }] },
  { task: 'T2 Apply coupon',  runs: [{ status: 'pass', sec: 24 }, { status: 'pass', sec: 29 }, { status: 'hesitate', sec: 34 }, { status: 'pass', sec: 26 }, { status: 'pass', sec: 28 }] },
  { task: 'T3 Confirm & pay', runs: [{ status: 'pass', sec: 27 }, { status: 'pass', sec: 31 }, { status: 'pass', sec: 25 }, { status: 'hesitate', sec: 38 }, { status: 'pass', sec: 29 }] },
];

const median = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const summarize = (runs) => {
  const done = runs.filter((r) => r.status !== 'fail').length;
  return {
    rate: Math.round((done / runs.length) * 100),
    med: median(runs.map((r) => r.sec)),
  };
};

console.log('');
console.log('Round 1 (5 users) vs Round 2 (5 fresh users)');
console.log('Task               R1 done   R2 done   R1 median   R2 median   Regression?');
for (let i = 0; i < round1.length; i++) {
  const a = summarize(round1[i].runs);
  const b = summarize(round2[i].runs);
  const reg = b.rate < a.rate || b.med > a.med ? 'Yes' : 'No';
  console.log(
    `${round1[i].task.padEnd(18)} ${String(a.rate).padStart(3)}%      ${String(b.rate).padStart(3)}%      ${String(a.med).padStart(4)} s      ${String(b.med).padStart(4)} s      ${reg}`
  );
}
