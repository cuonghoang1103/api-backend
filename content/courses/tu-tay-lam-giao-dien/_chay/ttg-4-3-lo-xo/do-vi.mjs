// Đo các thông số vật lý lò xo và tương phản màu cho bài ttg-4-3-lo-xo (bản tiếng Việt).
const dt = 1 / 60;

function simJump(k, c, m, dist = 360) {
  let x = 0, v = 0, t = 0, maxX = 0, peakT = 0;
  for (let i = 1; i <= 1800; i++) {
    const a = (-k * (x - dist) - c * v) / m;
    v += a * dt;
    x += v * dt;
    t = i * dt;
    if (x > maxX) { maxX = x; peakT = t; }
    if (Math.abs(dist - x) < 0.5 && Math.abs(v) < 0.5) break;
  }
  const zeta = c / (2 * Math.sqrt(k * m));
  const overPx = Math.max(0, maxX - dist);
  return {
    zeta,
    overPx,
    overPct: (overPx / dist) * 100,
    peakMs: Math.round(peakT * 1000),
    settleMs: Math.round(t * 1000)
  };
}

function simCut(k, c, m, d3, d1, cutMs, resetV) {
  let x = 0, v = 0, t = 0, target = d3;
  let cutX = 0, cutV = 0, cutT = 0, turnX = 0, turnT = 0, cutDone = false;
  for (let i = 0; i < 600; i++) {
    if (!cutDone && t * 1000 >= cutMs) {
      target = d1;
      cutX = x;
      cutT = t;
      if (resetV) v = 0;
      cutV = v;
      turnX = x;
      turnT = t;
      cutDone = true;
    }
    const a = (-k * (x - target) - c * v) / m;
    v += a * dt;
    x += v * dt;
    t += dt;
    if (cutDone && x > turnX) { turnX = x; turnT = t; }
    if (cutDone && Math.abs(target - x) < 0.5 && Math.abs(v) < 0.5) break;
  }
  const driftPx = Math.max(0, turnX - cutX);
  return {
    cutX,
    cutV: Math.round(cutV),
    driftPx,
    driftPct: (driftPx / d3) * 100,
    driftMs: Math.round((turnT - cutT) * 1000),
    totalMs: Math.round(t * 1000)
  };
}

function contrast(hex1, hex2) {
  const lum = (h) => {
    const n = h.replace('#', '');
    const rgb = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
    const lin = rgb.map((u) => (u <= 0.03928 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4)));
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  };
  const a = lum(hex1), b = lum(hex2);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const vn = (n, d = 1) => n.toFixed(d).replace('.', ',');
const m = simJump(240, 20, 1, 360);
const mWide = simJump(240, 20, 1, 532.5);
const mPhone = simJump(240, 20, 1, 235.5);
const crit = simJump(240, 31, 1, 360);
const low = simJump(240, 4, 1, 360);
const cutKeep = simCut(240, 20, 1, 360, 120, 80, false);
const cutWide = simCut(240, 20, 1, 532.5, 177.5, 80, false);
const cutPhone = simCut(240, 20, 1, 235.5, 78.5, 80, false);
const cutZero = simCut(240, 20, 1, 360, 120, 80, true);
const cCrit = 2 * Math.sqrt(240);
const lightPill = contrast('#ffffff', '#0f6e56');
const darkPill = contrast('#0d1714', '#5cc9a5');

console.log(
  [
    `Lò xo mẫu (độ cứng 240, độ cản 20, khối lượng 1): tỉ số cản ${vn(m.zeta, 2)}, đi lố ${vn(m.overPct)}% ở mọi cỡ màn hình, đạt đỉnh lúc ${m.peakMs} ms; đứng yên sau ${m.settleMs} ms trên quãng 360 px của trang mô phỏng, ${mWide.settleMs} ms ở khung mẫu 780 px (532,5 px) và ${mPhone.settleMs} ms ở màn 390 px.`,
    `Ngưỡng cản tới hạn ở độ cứng 240 và khối lượng 1 là ${vn(cCrit)} (cao hơn mức mẫu ${Math.round(((cCrit - 20) / 20) * 100)}%); khi đặt độ cản 31 trên quãng 360 px, độ đi lố còn ${vn(crit.overPx)} px và dừng sau ${crit.settleMs} ms.`,
    `Khi hạ độ cản xuống 4 (bản xấu) trên quãng 360 px: viên thuốc đi lố tới ${vn(low.overPx)} px (${vn(low.overPct)}%) và rung tới ${vn(low.settleMs / 1000)} giây mới đứng yên.`,
    `Ngắt giữa chừng sau 80 ms khi lao từ thẻ đầu sang thẻ cuối để quay về thẻ hai: giữ vận tốc tạo đà trôi êm ${vn(cutKeep.driftPct)}% quãng đường trong ${cutKeep.driftMs} ms kể từ khung đổi đích (${vn(cutWide.driftPx)} px ở khung 780 px, ${vn(cutPhone.driftPx)} px ở màn 390 px, ${vn(cutKeep.driftPx)} px trên quãng 360 px) và dừng lúc ${cutKeep.totalMs} ms; xoá vận tốc về 0 làm đà trôi bằng ${vn(cutZero.driftPx)} px.`,
    `Tương phản chữ trên viên thuốc: nền sáng đạt ${vn(lightPill, 2)} lần, nền tối đạt ${vn(darkPill, 2)} lần, đều vượt chuẩn AA.`
  ].join('\n')
);
