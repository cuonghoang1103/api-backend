// Mô phỏng người dùng bấm "Đặt hàng" qua bốn mức độ trễ máy chủ,
// so nút im lặng với nút có khoá và phản hồi tức thì.

const cases = [
  { label: 'Bật tắt tại chỗ', latencyMs: 40, clicksMs: [0] },
  { label: 'Lưu API nhanh', latencyMs: 320, clicksMs: [0] },
  { label: 'Thanh toán chậm', latencyMs: 1800, clicksMs: [0, 650, 1250] },
  { label: 'Xuất báo cáo', latencyMs: 12000, clicksMs: [0, 900, 2100, 3400] },
];

function fmtMs(ms) {
  return ms.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function tier(ms) {
  if (ms <= 100) return 'tới 100 ms';
  if (ms <= 1000) return 'tới 1 giây';
  if (ms <= 10000) return '1 đến 10 giây';
  return 'trên 10 giây';
}

function run(c, guarded) {
  let busyUntil = -1;
  let sent = 0;
  let blocked = 0;
  for (const t of c.clicksMs) {
    if (guarded && t < busyUntil) {
      blocked++;
      continue;
    }
    sent++;
    busyUntil = t + c.latencyMs;
  }
  return { visMs: guarded ? 16 : c.latencyMs, sent, dup: sent - 1, blocked };
}

for (const c of cases) {
  const s = run(c, false);
  const g = run(c, true);
  console.log(
    `${c.label.padEnd(15)} ${fmtMs(c.latencyMs).padStart(6)} ms (${tier(c.latencyMs)}) | im lặng: ${fmtMs(s.visMs)} ms, ${s.sent} lượt (${s.dup} trùng) | có khoá: ${fmtMs(g.visMs)} ms, ${g.sent} lượt (chặn ${g.blocked})`
  );
}
