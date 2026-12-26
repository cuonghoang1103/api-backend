// Tính ngân sách khung hình theo tần số quét và số khung rớt khi trừ phần việc nền của trình duyệt.
const rates = [30, 60, 120, 144];
const overheadMs = 4.0; // ước lượng phần việc nền của trình duyệt và luồng hợp thành
const tasksMs = [6, 12, 20, 42];
const so = (n, d) => n.toFixed(d).replace('.', ',');

console.log('Tần số  | Ngân sách | Phần code (-4 ms) | 6 ms  | 12 ms | 20 ms | 42 ms');
console.log('--------+-----------+-------------------+-------+-------+-------+------');
for (const hz of rates) {
  const budget = 1000 / hz;
  const app = Math.max(0, budget - overheadMs);
  const cols = tasksMs.map((task) => {
    const slots = Math.ceil((task + overheadMs) / budget);
    const dropped = slots - 1;
    return `${dropped} rớt`.padEnd(5);
  });
  console.log(
    `${(hz + ' Hz').padEnd(7)} | ` +
    `${(so(budget, 2) + ' ms').padEnd(9)} | ` +
    `${(so(app, 2) + ' ms').padEnd(17)} | ` +
    `${cols[0]} | ${cols[1]} | ${cols[2]} | ${cols[3]}`
  );
}
