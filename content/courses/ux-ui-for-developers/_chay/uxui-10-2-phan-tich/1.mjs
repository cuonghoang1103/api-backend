// chay/1.mjs — Score and prioritise findings from a 5-user usability test.
const findings = [
  {
    id: 'F1',
    title: 'Greyed-out Submit button looks frozen; no error hint',
    severity: 4, // 4 = Catastrophe (blocks task)
    users: [1, 1, 0, 1, 1], // P1, P2, P4, P5
    effortDays: 0.5,
    clip: 'P2 04:12-04:39 (27s)',
  },
  {
    id: 'F2',
    title: 'Discount code link blends into body text',
    severity: 3, // 3 = Major
    users: [1, 0, 1, 1, 0], // P1, P3, P4
    effortDays: 0.5,
    clip: 'P3 06:05-06:34 (29s)',
  },
  {
    id: 'F3',
    title: 'Confirmation screen hides order code below fold',
    severity: 2, // 2 = Minor
    users: [1, 1, 1, 0, 1], // P1, P2, P3, P5
    effortDays: 1.0,
    clip: 'P1 09:18-09:41 (23s)',
  },
  {
    id: 'F4',
    title: 'Footer link shifts 4px on 1440px screen',
    severity: 1, // 1 = Cosmetic
    users: [1, 1, 1, 1, 1], // Upper-bound exception: visible on all 5 screens (0 stumbled)
    effortDays: 0.25,
    clip: 'P5 00:40-00:52 (12s)',
  },
  {
    id: 'F5',
    title: 'Move top nav into collapsible left sidebar (wish)',
    severity: 2, // 2 = Minor / preference
    users: [0, 0, 0, 1, 0], // Only P4 asked loudly
    effortDays: 1.75,
    clip: 'P4 11:02-11:38 (36s)',
  },
];

const scored = findings
  .map((f) => {
    const freq = f.users.reduce((a, b) => a + b, 0);
    const score = f.severity * freq; // Severity (1-4) x Frequency (1-5) = max 20
    const perDay = score / f.effortDays;
    const tier =
      f.severity === 4 || score >= 12
        ? 'P0'
        : score >= 8
          ? 'P1'
          : score >= 5
            ? 'P2'
            : 'P3';
    return { ...f, freq, score, perDay, tier };
  })
  .filter((f) => f.freq > 0);

scored.sort(
  (a, b) =>
    Number(b.severity === 4) - Number(a.severity === 4) ||
    b.score - a.score ||
    b.perDay - a.perDay
);

const totalScore = scored.reduce((s, f) => s + f.score, 0);
console.log('ID  Sev  Freq  Score  Effort  Score/d  Tier  Clip');
for (const f of scored) {
  console.log(
    `${f.id}  ${String(f.severity).padStart(3)}  ${f.freq}/5   ${String(f.score).padStart(5)}  ${f.effortDays.toFixed(2).padStart(5)}d  ${f.perDay.toFixed(1).padStart(7)}  ${f.tier}    ${f.clip}`
  );
}

const budget = 2.0;
let used = 0;
const picked = [];
for (const f of scored) {
  if (used + f.effortDays <= budget + 1e-9) {
    picked.push(f);
    used += f.effortDays;
  }
}
const cleared = picked.reduce((s, f) => s + f.score, 0);
const pct = totalScore ? ((cleared / totalScore) * 100).toFixed(1) : '0.0';
console.log('');
console.log(
  `2.0d sprint pick: ${picked.map((f) => f.id).join(' + ')} = ${used.toFixed(1)}d | pain cleared: ${cleared}/${totalScore} (${pct}%)`
);
