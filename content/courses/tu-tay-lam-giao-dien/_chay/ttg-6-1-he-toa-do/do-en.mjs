// Compute all coordinates, symmetry, stroke expansion, and contrast ratios for the Kibi badge (EN).
const vb = { x: 0, y: 0, w: 240, h: 240 };
const axis = vb.w / 2;

const head = { x: 56, y: 62, w: 128, h: 96, rx: 28 };
const visor = { x: 70, y: 76, w: 100, h: 68, rx: 14 };
const earLeft = { x: 42, y: 96, w: 16, h: 36, rx: 8 };
const earRight = { x: 182, y: 96, w: 16, h: 36, rx: 8 };
const collar = [[72, 202], [86, 168], [154, 168], [168, 202]];
const shadow = { cx: 120, cy: 212, rx: 64, ry: 8 };
const eyeLeft = { cx: 98, cy: 106, r: 11 };
const eyeRight = { cx: 142, cy: 106, r: 11 };
const bulb = { cx: 120, cy: 28, r: 10 };
const stem = { x1: 120, y1: 62, x2: 120, y2: 38 };
const wave = [[96, 186], [108, 186], [114, 176], [122, 192], [128, 184], [144, 184]];
const stroke = 4;

const lum = (hex) => {
  const n = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => {
    const v = parseInt(n.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const headOffset = (head.x + head.w / 2) - axis;
const visorInset = visor.x - head.x;
const innerRadius = head.rx - visorInset;
const eyeGap = (eyeRight.cx - eyeRight.r) - (eyeLeft.cx + eyeLeft.r);
const outerLeft = earLeft.x - stroke / 2;
const outerRight = earRight.x + earRight.w + stroke / 2;
const outerTop = bulb.cy - bulb.r - stroke / 2;
const outerBottom = shadow.cy + shadow.ry;
const totalW = outerRight - outerLeft;
const totalH = outerBottom - outerTop;
const earInner = earLeft.w - stroke;
const earInnerAt16 = earLeft.w - 16;

let waveLen = 0;
for (let i = 1; i < wave.length; i++) {
  waveLen += Math.hypot(wave[i][0] - wave[i - 1][0], wave[i][1] - wave[i - 1][1]);
}

const light = {
  surface: '#ffffff', stage: '#efeee7', ink: '#1b2420', muted: '#525d57',
  shell: '#35685b', visor: '#15201d', eye: '#7ef2cb', outline: '#182b26', signal: '#eb9834'
};
const dark = {
  surface: '#192022', stage: '#20292c', ink: '#eaf0ed', muted: '#a1aea8',
  shell: '#3d7868', visor: '#0e1614', eye: '#86f7d1', outline: '#0e1815', signal: '#f4ad52'
};

console.log(`Center axis of the ${vb.w} × ${vb.h} viewBox: x = ${axis}, head horizontal offset: ${headOffset} units`);
console.log(`Visor inset is ${visorInset} units on all sides, inner corner radius ${visor.rx} (${head.rx} minus ${visorInset} equals ${innerRadius})`);
console.log(`Ears mirror across x = ${axis}: left ear spans ${earLeft.x} to ${earLeft.x + earLeft.w}, right ear spans ${earRight.x} to ${earRight.x + earRight.w}`);
console.log(`Collar trapezoid symmetry: bottom width ${collar[3][0] - collar[0][0]}, top width ${collar[2][0] - collar[1][0]}, height ${collar[0][1] - collar[1][1]} units`);
console.log(`Eyes sit at x = ${eyeLeft.cx} and x = ${eyeRight.cx}, leaving a ${eyeGap}-unit gap between inner edges (one full eye diameter)`);
console.log(`Antenna stem runs from y = ${stem.y1} to y = ${stem.y2}, meeting the bulb bottom (cy ${bulb.cy} plus radius ${bulb.r})`);
console.log(`Collar signal polyline has ${wave.length} points with a total length of ${waveLen.toFixed(1)} units`);
console.log(`A ${stroke}-unit stroke splits half inside and half outside (${stroke / 2} units per side): ear interior stays ${earInner} units wide, whereas a 16-unit stroke leaves ${earInnerAt16} units`);
console.log(`Full badge bounds including strokes and shadow: ${totalW} wide (${outerLeft} to ${outerRight}) by ${totalH} tall (${outerTop} to ${outerBottom})`);
console.log(`Body heading contrast on card surface: ${contrast(light.ink, light.surface).toFixed(2)}:1 in light mode, ${contrast(dark.ink, dark.surface).toFixed(2)}:1 in dark mode`);
console.log(`Muted text contrast on card surface: ${contrast(light.muted, light.surface).toFixed(2)}:1 in light mode, ${contrast(dark.muted, dark.surface).toFixed(2)}:1 in dark mode`);
console.log(`Bright eye contrast on visor: ${contrast(light.eye, light.visor).toFixed(2)}:1 in light mode, ${contrast(dark.eye, dark.visor).toFixed(2)}:1 in dark mode`);
console.log(`Signal wave contrast on collar: ${contrast(light.eye, light.shell).toFixed(2)}:1 in light mode, ${contrast(dark.eye, dark.shell).toFixed(2)}:1 in dark mode`);
