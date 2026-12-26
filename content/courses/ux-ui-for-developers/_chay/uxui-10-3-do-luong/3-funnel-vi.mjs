// chay/3-funnel-vi.mjs — Phễu chuyển đổi thanh toán trước và sau khi sửa
const fm = (n, d = 1) => n.toFixed(d).replace('.', ',');
const fi = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const steps = [
  { name: '1. Mở trang giá', before: 2400, after: 2400 },
  { name: '2. Chọn gói', before: 1080, after: 1104 },
  { name: '3. Biểu mẫu thanh toán', before: 540, after: 612 },
  { name: '4. Thanh toán xong', before: 216, after: 428 },
];

function report(label, key) {
  console.log(label);
  for (let i = 0; i < steps.length; i++) {
    const cur = steps[i][key];
    const prev = i === 0 ? cur : steps[i - 1][key];
    const stepRate = (cur / prev) * 100;
    const dropRate = 100 - stepRate;
    const overall = (cur / steps[0][key]) * 100;
    const detail = i === 0 ? 'bước đầu' : `qua bước ${fm(stepRate)}% (rớt ${fm(dropRate)}%)`;
    console.log(`  ${steps[i].name.padEnd(23)} ${fi(cur).padStart(5)} | toàn phễu ${fm(overall).padStart(5)}% | ${detail}`);
  }
}

report('Trước khi sửa:', 'before');
report('Sau khi sửa:', 'after');
