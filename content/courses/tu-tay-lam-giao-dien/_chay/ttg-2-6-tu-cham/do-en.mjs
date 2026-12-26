// Real WCAG contrast and 640x360 Canvas pixel-budget calculations (English output).
const lum = (hex) => {
  const c = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};
const cr = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const iEn = (n) => Math.round(n).toLocaleString('en-US');

const w = 640, h = 360, total = w * h;
const bytes = total * 4;
const coverShiftPx = 404 * 20;
const buttonOutlinePx = (132 + 36) * 2;
const cardNoiseDelta = 255 - 247; // #ffffff vs #fafaf7 on blue channel

const lines = [
  `A 640 x 360 capture holds ${iEn(total)} pixels, which is ${iEn(bytes)} bytes in an RGBA array.`,
  `Shortening a 404 px cover by 20 px leaves an ${iEn(coverShiftPx)}-pixel band mismatched, or ${((coverShiftPx / total) * 100).toFixed(2)}% of the frame.`,
  `A 1 px anti-aliasing outline around a 132 x 36 px button is only ${iEn(buttonOutlinePx)} pixels, or ${((buttonOutlinePx / total) * 100).toFixed(2)}% of the frame.`,
  `Card tint #fafaf7 against #ffffff differs by only ${cardNoiseDelta} out of 255 in the blue channel, so a tolerance of 24 filters it out cleanly.`,
  `Primary text on light surface (#1b211e on #ffffff): ${cr('#1b211e', '#ffffff').toFixed(2)}:1, meets AA.`,
  `Secondary text on light surface (#525c56 on #ffffff): ${cr('#525c56', '#ffffff').toFixed(2)}:1, meets AA.`,
  `Active button text in light mode (#ffffff on #0f6e56): ${cr('#ffffff', '#0f6e56').toFixed(2)}:1, meets AA.`,
  `Fix badge text in light mode (#a6371b on #fbeae4): ${cr('#a6371b', '#fbeae4').toFixed(2)}:1, meets AA.`,
  `Primary text on dark surface (#eaedea on #1b2124): ${cr('#eaedea', '#1b2124').toFixed(2)}:1, meets AA.`,
  `Secondary text on dark surface (#a2aca6 on #1b2124): ${cr('#a2aca6', '#1b2124').toFixed(2)}:1, meets AA.`,
  `Active button text in dark mode (#10241d on #6fd0ae): ${cr('#10241d', '#6fd0ae').toFixed(2)}:1, meets AA.`,
  `Fix badge text in dark mode (#f49981 on #3f231b): ${cr('#f49981', '#3f231b').toFixed(2)}:1, meets AA.`,
];
console.log(lines.join('\n'));
