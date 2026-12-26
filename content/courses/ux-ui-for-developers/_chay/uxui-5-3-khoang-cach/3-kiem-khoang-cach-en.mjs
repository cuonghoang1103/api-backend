// Audits spacing tokens against 4px grid and Gestalt proximity
const cases = [
  { name: 'Before', t: { label: 12, field: 12, pad: 10, 'card-gap': 19, sec: 16 } },
  { name: 'After ', t: { label: 4,  field: 16, pad: 24, 'card-gap': 24, sec: 48 } },
];
for (const c of cases) {
  const off = Object.entries(c.t).filter(([, v]) => v % 4 !== 0).map(([k, v]) => `${k}=${v}px`);
  const r1 = c.t.field / c.t.label;
  const r2 = c.t.sec / c.t.field;
  const okP = c.t.pad >= c.t.field;
  console.log(`${c.name} | off-4px: ${off.length ? off.join(', ') : 'none'} | field/label ${r1.toFixed(1)}x (${r1 >= 2 ? 'met' : 'missed'}) | section/field ${r2.toFixed(1)}x (${r2 >= 1.5 ? 'met' : 'missed'}) | pad >= field (${okP ? 'met' : 'missed'})`);
}
