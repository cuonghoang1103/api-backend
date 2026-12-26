const steps = [
  { id: 'B1', name: 'Chọn gói và suất học', sessions: 1240, sec: 38 },
  { id: 'B2', name: 'Thông tin tài khoản', sessions: 868, sec: 142 },
  { id: 'B3', name: 'Thanh toán và tổng tiền', sessions: 312, sec: 54 },
  { id: 'B4', name: 'Xác nhận hoàn tất', sessions: 198, sec: 19 },
];
const vn = (x, d = 1) => x.toFixed(d).replace('.', ',');
const start = steps[0].sessions;
let worst = { from: '', to: '', drop: 0, lost: 0 };
steps.forEach((s, i) => {
  const pct = vn((s.sessions / start) * 100).padStart(5);
  const head = `${s.id} ${s.name.padEnd(24)} ${String(s.sessions).padStart(4)} (${pct}%)`;
  if (!i) return console.log(`${head}  trung vị ${s.sec} giây`);
  const prev = steps[i - 1], lost = prev.sessions - s.sessions, drop = (lost / prev.sessions) * 100;
  if (drop > worst.drop) worst = { from: prev.id, to: s.id, drop, lost };
  console.log(`${head}  rơi -${vn(drop)}% (-${lost})  trung vị ${s.sec} giây`);
});
const end = steps.at(-1).sessions;
console.log(`Hoàn tất: ${vn((end / start) * 100)}% (${end}/${start}) | Rò rỉ lớn nhất: ${worst.from} sang ${worst.to} (-${vn(worst.drop)}%, mất ${worst.lost} người)`);
