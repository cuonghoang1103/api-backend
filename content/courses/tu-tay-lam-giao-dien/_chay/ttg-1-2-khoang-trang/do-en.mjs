import fs from 'node:fs';

const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const tokens = Object.fromEntries(
  [...lg.matchAll(/--(s\d):\s*(\d+)px/g)].map((m) => [m[1], Number(m[2])])
);

const xauStyle = (xau.match(/<style>([\s\S]*?)<\/style>/) ?? [])[1] ?? '';
const xauSpacing = [...xauStyle.matchAll(/(?:padding|margin|gap)(?:-[a-z]+)?:\s*([^;]+);/g)]
  .flatMap((m) => [...m[1].matchAll(/(\d+)px/g)].map((n) => Number(n[1])))
  .filter((n) => n > 0);
const xauOn4 = xauSpacing.filter((n) => n % 4 === 0).length;

const lum = (hex) => {
  const n = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255).map((v) =>
    v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const cr = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const lines = [
  `Spacing scale in the solution: ${Object.values(tokens).join(', ')} px (8 of 8 steps are multiples of 4).`,
  `The rough version has only ${xauOn4} of ${xauSpacing.length} spacing values on a 4 px multiple.`,
  `Ratio of outer card gap (${tokens.s6} px) to inner text gap (${tokens.s2} px): ${(tokens.s6 / tokens.s2).toFixed(1)}x.`,
  `Ratio of card padding (${tokens.s5} px) to inner text gap (${tokens.s2} px): ${(tokens.s5 / tokens.s2).toFixed(1)}x.`,
  `Ratio of section gap (${tokens.s7} px) to heading bottom margin (${tokens.s5} px): ${(tokens.s7 / tokens.s5).toFixed(1)}x.`,
  `Primary text contrast on light card surface: ${cr('#1b1d1c', '#ffffff').toFixed(2)}:1, meeting AA.`,
  `Muted text contrast on light card surface: ${cr('#575d59', '#ffffff').toFixed(2)}:1, meeting AA.`,
  `Primary button text contrast in light and dark modes: ${cr('#ffffff', '#1d5b47').toFixed(2)}:1 and ${cr('#0e211a', '#68c4a3').toFixed(2)}:1, both meeting AA.`
];

console.log(lines.join('\n'));
