// Kiểm tra bản ghi phiên dùng trước và sau khi che ô nhập liệu cùng vùng hiển thị PII.
const fields = [
  { selector: '#course-filter', tag: 'select', type: 'select', value: 'frontend', pii: false, masked: false },
  { selector: '#student-email', tag: 'input', type: 'email', value: 'linh.tran@uni.edu.vn', pii: true, masked: false },
  { selector: '#student-phone', tag: 'input', type: 'tel', value: '0912345678', pii: true, masked: false },
  { selector: '#card-number', tag: 'input', type: 'text', value: '4242-4242-4242-1111', pii: true, masked: false },
  { selector: '#account-pass', tag: 'input', type: 'password', value: 's3cr3tPass!', pii: true, masked: false },
  { selector: '.order-summary-name', tag: 'span', type: 'text', value: 'Tran Gia Linh', pii: true, masked: false },
];

function capture(list, maskAllInputs, maskAttrSelectors) {
  let leaked = 0;
  const out = list.map((f) => {
    const shouldMask = (maskAllInputs && f.tag === 'input') || maskAttrSelectors.has(f.selector);
    const recorded = shouldMask ? '[đã che]' : f.value;
    if (f.pii && recorded !== '[đã che]') leaked++;
    return { selector: f.selector, recorded, pii: f.pii };
  });
  return { leaked, piiTotal: list.filter((f) => f.pii).length, out };
}

const raw = capture(fields, false, new Set());
const safe = capture(fields, true, new Set(['.order-summary-name']));

console.log(`Bản ghi chưa che: lộ ${raw.leaked}/${raw.piiTotal} trường thông tin cá nhân`);
for (const r of raw.out) if (r.pii) console.log(`  Lộ      ${r.selector.padEnd(20)}: ${r.recorded}`);
console.log(`Bản ghi đã che  : lộ ${safe.leaked}/${safe.piiTotal} trường thông tin cá nhân`);
for (const r of safe.out) console.log(`  An toàn ${r.selector.padEnd(20)}: ${r.recorded}`);
