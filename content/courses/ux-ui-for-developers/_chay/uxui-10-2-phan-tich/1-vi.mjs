// chay/1-vi.mjs — Chấm điểm và xếp ưu tiên năm lỗi từ buổi test thanh toán (khớp triage.mjs trong vi.html).
const findings = [
  {
    id: 'F1',
    severity: 4,
    users: [1, 1, 0, 1, 1],
    effortDays: 0.5,
    clip: 'P2 04:12-04:39 (27s)',
  },
  {
    id: 'F2',
    severity: 3,
    users: [1, 0, 1, 1, 0],
    effortDays: 0.5,
    clip: 'P3 06:05-06:34 (29s)',
  },
  {
    id: 'F3',
    severity: 2,
    users: [1, 1, 1, 0, 1],
    effortDays: 1.0,
    clip: 'P1 09:18-09:41 (23s)',
  },
  {
    id: 'F4',
    severity: 1,
    users: [1, 1, 1, 1, 1],
    effortDays: 0.25,
    clip: 'P5 00:40-00:52 (12s)',
  },
  {
    id: 'F5',
    severity: 2,
    users: [0, 0, 0, 1, 0],
    effortDays: 1.75,
    clip: 'P4 11:02-11:38 (36s)',
  },
];

const rows = findings
  .map((f) => {
    const freq = f.users.reduce((a, b) => a + b, 0);
    const score = f.severity * freq;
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
  .filter((f) => f.freq > 0)
  .sort(
    (a, b) =>
      Number(b.severity === 4) - Number(a.severity === 4) ||
      b.score - a.score ||
      b.perDay - a.perDay
  );

const total = rows.reduce((s, f) => s + f.score, 0);
console.log('Mã  Mức  Gặp  Điểm  Công    Điểm/ngày  Nhóm  Clip');
for (const f of rows) {
  console.log(
    `${f.id}  ${String(f.severity).padStart(3)}  ${f.freq}/5  ${String(f.score).padStart(4)}  ${f.effortDays.toFixed(2).padStart(5)}d  ${f.perDay.toFixed(1).padStart(9)}  ${f.tier}    ${f.clip}`
  );
}

let used = 0;
const picked = [];
for (const f of rows) {
  if (used + f.effortDays <= 2.0 + 1e-9) {
    picked.push(f);
    used += f.effortDays;
  }
}
const cleared = picked.reduce((s, f) => s + f.score, 0);
console.log(
  `\nGói 2.0d: ${picked.map((f) => f.id).join(' + ')} = ${used.toFixed(1)}d | dọn ${cleared}/${total} điểm (${total ? ((cleared / total) * 100).toFixed(1) : '0.0'}%)`
);
