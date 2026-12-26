// Kiểm tra đồ thị luồng prototype Figma: phát hiện màn không tới được, ngõ cụt và màn thiếu đường quay lại.
function auditFlow(name, start, goal, screens) {
  const dist = new Map([[start, 0]]), q = [start];
  while (q.length) {
    const cur = q.shift();
    for (const e of screens[cur] ?? [])
      if (!dist.has(e.to)) { dist.set(e.to, dist.get(cur) + 1); q.push(e.to); }
  }
  const all = Object.keys(screens);
  const unreachable = all.filter((s) => !dist.has(s));
  const deadEnds = all.filter((s) => dist.has(s) && !(screens[s] ?? []).length);
  const noReturn = all.filter((s) => s !== start && dist.has(s) && (screens[s] ?? []).length &&
    !(screens[s] ?? []).some((e) => dist.get(e.to) < dist.get(s)));
  const goalSteps = dist.has(goal) ? `${dist.get(goal)} lần bấm` : 'không tới được';
  console.log(`${name}\n  Số màn hình: ${all.length} | Tới được: ${dist.size}/${all.length} | Ít nhất để tới ${goal}: ${goalSteps}`
    + `\n  Không tới được: ${unreachable.join(', ') || 'không có'}`
    + `\n  Ngõ cụt: ${deadEnds.join(', ') || 'không có'}`
    + `\n  Thiếu đường quay lại: ${noReturn.join(', ') || 'không có'}`);
}

const broken = {
  Rooms: [{ to: 'Detail' }], Detail: [{ to: 'ConfirmOverlay' }],
  ConfirmOverlay: [{ to: 'Done' }], Done: [], ErrorSlotTaken: [{ to: 'Detail' }],
};
const fixed = {
  Rooms: [{ to: 'Detail' }],
  Detail: [{ to: 'Rooms' }, { to: 'ConfirmOverlay' }, { to: 'ErrorSlotTaken' }],
  ConfirmOverlay: [{ to: 'Detail' }, { to: 'Done' }],
  Done: [{ to: 'Rooms' }], ErrorSlotTaken: [{ to: 'Detail' }],
};

auditFlow('Bản hỏng (chỉ nối luồng đẹp)', 'Rooms', 'Done', broken);
auditFlow('Bản đã sửa (có quay lại, đóng lớp phủ và nhánh lỗi)', 'Rooms', 'Done', fixed);
