// Kiểm tra hai sơ đồ trang có cùng 14 tác vụ (trước và sau khi sửa IA).
const MO_HO = new Set([
  'Entities', 'Misc', 'More', 'System', 'Parameters', 'Legacy', 'CSV Dump'
]);

const truoc = {
  primary: [
    { label: 'Home' },
    { label: 'Modules', children: [{ label: 'Catalog' }, { label: 'Enrollments' }] },
    { label: 'Entities', children: [{ label: 'Students' }, { label: 'Instructors' }] },
    {
      label: 'Transactions',
      children: [
        { label: 'Ledger', children: [{ label: 'Legacy', children: [{ label: 'Export PDF Invoice' }] }] }
      ]
    },
    {
      label: 'System',
      children: [
        { label: 'Parameters', children: [{ label: 'Security', children: [{ label: 'API Keys' }] }] },
        { label: 'Preferences', children: [{ label: 'Email Alerts' }] }
      ]
    },
    { label: 'Misc', children: [{ label: 'Certificates' }, { label: 'Help Desk' }] },
    { label: 'Reports' },
    { label: 'Tools', children: [{ label: 'CSV Dump' }] },
    { label: 'More', children: [{ label: 'Team Roles' }, { label: 'Account Profile' }] }
  ],
  utility: []
};

const sau = {
  primary: [
    { label: 'Dashboard' },
    { label: 'Courses', children: [{ label: 'Catalog' }, { label: 'Enrollments' }, { label: 'Certificates' }] },
    { label: 'People', children: [{ label: 'Students' }, { label: 'Instructors' }, { label: 'Team Roles' }] },
    { label: 'Billing', children: [{ label: 'Invoices' }, { label: 'Reports' }] },
    { label: 'Developers', children: [{ label: 'API Keys' }, { label: 'CSV Export' }] }
  ],
  utility: [
    { label: 'Account', children: [{ label: 'Profile' }, { label: 'Notifications' }] },
    { label: 'Help' }
  ]
};

const soViet = (n) => n.toFixed(2).replace('.', ',');

function kiemTra(ten, cay) {
  const doSauLa = [];
  let soMoHo = 0;

  function duyet(cacNut, cap) {
    for (const nut of cacNut) {
      if (MO_HO.has(nut.label)) soMoHo++;
      if (!nut.children || nut.children.length === 0) {
        doSauLa.push(cap);
      } else {
        duyet(nut.children, cap + 1);
      }
    }
  }

  duyet(cay.primary, 1);
  duyet(cay.utility, 1);

  const soChinh = cay.primary.length;
  const soTienIch = cay.utility.length;
  const sauNhat = Math.max(...doSauLa);
  const sauTrungBinh = doSauLa.reduce((a, b) => a + b, 0) / doSauLa.length;
  const biChon = doSauLa.filter((d) => d >= 3).length;
  const chiSoHick = Math.log2(soChinh + 1);

  console.log(
    `${ten.padEnd(9)} | ${doSauLa.length} tác vụ | ${soChinh} mục chính (${soTienIch} tiện ích) | ` +
    `sâu nhất: ${sauNhat} | sâu trung bình: ${soViet(sauTrungBinh)} | ` +
    `sâu từ cấp 3: ${biChon} | nhãn mơ hồ: ${soMoHo} | chỉ số Hick: ${soViet(chiSoHick)}`
  );
}

kiemTra('Trước sửa', truoc);
kiemTra('Sau sửa', sau);
