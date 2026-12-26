// chay/3-motion-budget-vi.mjs — Số khung hình và quãng đường đường cong chuyển động giao diện

function cubicAt(p1, p2, u) {
  const inv = 1 - u;
  return 3 * inv * inv * u * p1 + 3 * inv * u * u * p2 + u * u * u;
}

function solveBezierY(x1, y1, x2, y2, targetX) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (cubicAt(x1, x2, mid) < targetX) lo = mid;
    else hi = mid;
  }
  return cubicAt(y1, y2, (lo + hi) / 2);
}

console.log('Thời lượng  Khung 60 Hz  Khung 120 Hz  Vai trò');
const durations = [
  { ms: 100, role: 'phản hồi tức thì (hover, focus)' },
  { ms: 180, role: 'khối nhỏ (menu thả, tooltip, tab)' },
  { ms: 250, role: 'bảng phụ (panel), modal, drawer mở vào' },
  { ms: 600, role: 'chậm chạp với thao tác thường ngày' },
];
for (const d of durations) {
  const f60 = Math.round(d.ms / (1000 / 60));
  const f120 = Math.round(d.ms / (1000 / 120));
  console.log(
    `${String(d.ms).padStart(6)} ms   ${String(f60).padStart(5)} khung  ${String(f120).padStart(6)} khung   ${d.role}`,
  );
}

console.log('');
console.log('Quãng đường đi được tại mốc 25%, 50%, 75% thời gian');
const curves = [
  { name: 'Giảm tốc (0; 0; 0,2; 1)', p: [0, 0, 0.2, 1] },
  { name: 'CSS ease-out (0; 0; 0,58; 1)', p: [0, 0, 0.58, 1] },
  { name: 'Tuyến tính (0; 0; 1; 1)', p: [0, 0, 1, 1] },
  { name: 'Tăng tốc (0,4; 0; 1; 1)', p: [0.4, 0, 1, 1] },
];
for (const c of curves) {
  const p25 = Math.round(solveBezierY(...c.p, 0.25) * 100);
  const p50 = Math.round(solveBezierY(...c.p, 0.5) * 100);
  const p75 = Math.round(solveBezierY(...c.p, 0.75) * 100);
  console.log(`${c.name.padEnd(28)}  mốc 25%: ${String(p25).padStart(2)}%, mốc 50%: ${String(p50).padStart(2)}%, mốc 75%: ${String(p75).padStart(2)}%`);
}
