// Calculate exact per-frame budgets across refresh rates and missed VSync counts.
const rates = [30, 60, 120, 144];
const overheadMs = 4.0; // browser/compositor housekeeping estimate
const tasksMs = [6, 12, 20, 42];

console.log('Refresh | Budget   | App (-4 ms) |  6 ms  | 12 ms  | 20 ms  | 42 ms');
console.log('--------+----------+-------------+--------+--------+--------+-------');
for (const hz of rates) {
  const budget = 1000 / hz;
  const app = Math.max(0, budget - overheadMs);
  const cols = tasksMs.map((task) => {
    const slots = Math.ceil((task + overheadMs) / budget);
    const dropped = slots - 1;
    return `${dropped} drop`.padEnd(6);
  });
  console.log(
    `${(hz + ' Hz').padEnd(7)} | ` +
    `${(budget.toFixed(2) + ' ms').padEnd(8)} | ` +
    `${(app.toFixed(2) + ' ms').padEnd(11)} | ` +
    `${cols[0]} | ${cols[1]} | ${cols[2]} | ${cols[3]}`
  );
}
