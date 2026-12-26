// Kiểm tra khoảng cách theo bậc 4px và tỉ lệ gần nhau Gestalt
const cases = [
  { name: 'Trước sửa', t: { nhãn: 12, trường: 12, đệm: 10, 'khe thẻ': 19, mục: 16 } },
  { name: 'Sau sửa  ', t: { nhãn: 4,  trường: 16, đệm: 24, 'khe thẻ': 24, mục: 48 } },
];
const fmt = (n) => n.toFixed(1).replace('.', ',');
for (const c of cases) {
  const off = Object.entries(c.t).filter(([, v]) => v % 4 !== 0).map(([k, v]) => `${k}=${v}px`);
  const r1 = c.t.trường / c.t.nhãn;
  const r2 = c.t.mục / c.t.trường;
  const okP = c.t.đệm >= c.t.trường;
  console.log(`${c.name} | lệch 4px: ${off.length ? off.join(', ') : 'không'} | trường/nhãn ${fmt(r1)}x (${r1 >= 2 ? 'đạt' : 'chưa đạt'}) | mục/trường ${fmt(r2)}x (${r2 >= 1.5 ? 'đạt' : 'chưa đạt'}) | đệm >= trường (${okP ? 'đạt' : 'chưa đạt'})`);
}
