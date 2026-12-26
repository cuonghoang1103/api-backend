// Ví dụ giả định (số liệu minh hoạ) so sánh màn hình thanh toán trước và sau khi sửa
const fmtDec = (n) => n.toFixed(2).replace('.', ',');

const versions = [
  {
    name: 'Trước',
    submitW: 32,
    submitH: 26,
    submitDist: 340,
    topActions: 11,
    maxGroupFields: 10,
    jakobPassed: 1,
    jakobTotal: 4,
    userSteps: 10,
    systemSteps: 2,
  },
  {
    name: 'Sau  ',
    submitW: 160,
    submitH: 48,
    submitDist: 96,
    topActions: 3,
    maxGroupFields: 3,
    jakobPassed: 4,
    jakobTotal: 4,
    userSteps: 4,
    systemSteps: 8,
  },
];

for (const v of versions) {
  const minSide = Math.min(v.submitW, v.submitH);
  const id = Math.log2(v.submitDist / minSide + 1);
  const hickBits = Math.log2(v.topActions + 1);
  const totalComplexity = v.userSteps + v.systemSteps;
  console.log(
    `${v.name} | Fitts nhỏ nhất ${String(minSide).padStart(2)} px, ID ${fmtDec(id)} bit` +
    ` | Hick ${String(v.topActions).padStart(2)} nút (${fmtDec(hickBits)} bit)` +
    ` | Miller tối đa ${String(v.maxGroupFields).padStart(2)} ô/nhóm` +
    ` | Jakob ${v.jakobPassed}/${v.jakobTotal}` +
    ` | Tesler người dùng ${String(v.userSteps).padStart(2)} + mã ${v.systemSteps} = ${totalComplexity}`
  );
}
