// Upper-bound pixel read model for a 64px sticky header during 60 fps scroll
// Model: unoptimized separable 2-pass Gaussian blur truncated at +/-2 sigma (4*sigma + 1 taps per axis)
// Note: real engines like Skia downsample or approximate large blurs, so this is a model upper bound.
const fps = 60;
const sigmaCss = 16;

function calc(label, cssW, cssH, dpr) {
  const devPx = cssW * dpr * cssH * dpr;
  const sigmaDev = sigmaCss * dpr;
  const tapsPerAxis = 4 * sigmaDev + 1;
  const blurTaps = tapsPerAxis * 2;
  const blurPerFrame = devPx * blurTaps;
  const blurPerSec = blurPerFrame * fps;
  return { label, devPx, blurTaps, blurPerFrame, blurPerSec };
}

const rows = [
  calc('1366x64 DPR 1 (naive 2-pass +/-2s)', 1366, 64, 1),
  calc('1440x64 DPR 2 (naive 2-pass +/-2s)', 1440, 64, 2),
];

console.log('Model upper bound (unoptimized 2-pass Gaussian, sigma = 16px):');
for (const r of rows) {
  const perF = (r.blurPerFrame / 1e6).toFixed(1).padStart(5);
  const perS = (r.blurPerSec / 1e6).toFixed(0).padStart(5);
  console.log(`${r.label}: ${r.devPx.toLocaleString('en-US').padStart(7)} px x ${String(r.blurTaps).padStart(3)} taps = ${perF}M reads/frame (${perS}M/s at 60 fps)`);
}
const dpr1 = rows[0].devPx;
console.log(`1366x64 DPR 1 (rgba 0.94, no blur):  ${dpr1.toLocaleString('en-US').padStart(7)} px x   1 blend =  ${(dpr1 / 1e6).toFixed(2)}M reads/frame (no blur pass)`);
console.log(`1366x64 DPR 1 (solid opaque fill):   ${dpr1.toLocaleString('en-US').padStart(7)} px x   0 reads =  0.00M backdrop reads/frame`);
