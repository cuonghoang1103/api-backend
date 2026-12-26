// Measure spring physics and color contrast for lesson ttg-4-3-lo-xo (English).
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
    `Model spring (stiffness 240, damping 20, mass 1): damping ratio ${m.zeta.toFixed(2)}, overshoot ${m.overPct.toFixed(1)}% at every screen width, peak at ${m.peakMs} ms; settles at ${m.settleMs} ms on the 360 px lab span, ${mWide.settleMs} ms on the 780 px model card (532.5 px trip), and ${mPhone.settleMs} ms on a 390 px screen.`,
    `Critical damping at stiffness 240 and mass 1 is ${cCrit.toFixed(1)} (${Math.round(((cCrit - 20) / 20) * 100)}% above the model value); at damping 31 over 360 px, overshoot drops to ${crit.overPx.toFixed(1)} px and settles at ${crit.settleMs} ms.`,
    `Low damping of 4 (ugly version) over 360 px: overshoot spikes to ${low.overPx.toFixed(1)} px (${low.overPct.toFixed(1)}%) and rings for ${(low.settleMs / 1000).toFixed(1)} seconds before settling.`,
    `Mid-flight redirect at 80 ms from the first tab toward the last tab and back to the second tab: keeping velocity drifts smoothly across ${cutKeep.driftPct.toFixed(1)}% of the trip in ${cutKeep.driftMs} ms after the target change (${cutWide.driftPx.toFixed(1)} px on the 780 px card, ${cutPhone.driftPx.toFixed(1)} px at 390 px, ${cutKeep.driftPx.toFixed(1)} px on the 360 px span) and settles at ${cutKeep.totalMs} ms; zeroing velocity drops drift to ${cutZero.driftPx.toFixed(1)} px.`,
    `Active pill label contrast: ${lightPill.toFixed(2)}:1 in light mode and ${darkPill.toFixed(2)}:1 in dark mode, both above AA.`
  ].join('\n')
);
