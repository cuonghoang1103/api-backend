// Audit raw Figma Dev Mode CSS vs. clean tokenized CSS (Node standard library only).
// Usage: node chay/1-kiem-redline-en.mjs [spec-before.css spec-after.css ...]
import fs from 'node:fs';

const rawFigma = [
  ['position', 'absolute'],
  ['left', '32px'],
  ['top', '124px'],
  ['width', '342px'],
  ['height', '36px'],
  ['padding', '11px 17px'],
  ['border-radius', '7px'],
  ['font-size', '13px'],
  ['background', '#0F6E56'],
  ['color', '#FFFFFF'],
];

const cleanSpec = [
  ['display', 'inline-flex'],
  ['width', '100%'],
  ['min-height', '44px'],
  ['padding', 'var(--space-3) var(--space-4)'],
  ['border', '0'],
  ['border-radius', 'var(--radius-md)'],
  ['font-family', 'inherit'],
  ['font-size', '0.875rem'],
  ['background', 'var(--color-action-bg)'],
  ['color', 'var(--color-action-fg)'],
];

function parseCssDecls(cssText) {
  const clean = cssText
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/:root\s*\{[\s\S]*?\}/g, '');
  const decls = [];
  for (const m of clean.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/gi)) {
    decls.push([m[1].trim().toLowerCase(), m[2].trim()]);
  }
  return decls;
}

function audit(name, decls) {
  let offGrid = 0;
  let rawHex = 0;
  let fixed = 0;
  const details = [];
  for (const [p, v] of decls) {
    if (p === 'position' && v === 'absolute') { fixed++; details.push('position: absolute'); }
    if ((p === 'left' || p === 'top') && /^-?\d+px$/.test(v)) { fixed++; details.push(`${p}: ${v}`); }
    if (p === 'width' && /^\d+px$/.test(v)) { fixed++; details.push(`fixed width ${v}`); }
    if (p === 'height' && /^\d+px$/.test(v)) { fixed++; details.push(`fixed height ${v}`); }
    if (/#[0-9a-f]{3,8}\b/i.test(v)) { rawHex++; details.push(`${p}: ${v}`); }
    if (['padding', 'border-radius', 'height', 'gap'].includes(p)) {
      for (const m of v.matchAll(/(\d+)px/g)) {
        const px = Number(m[1]);
        if (px % 4 !== 0) {
          offGrid++;
          details.push(`${p} ${px}px to ${Math.round(px / 4) * 4}px`);
        }
      }
    }
    if (p === 'font-size' && /^\d+px$/.test(v)) {
      details.push(`font-size ${v} to ${Number(v.replace('px', '')) / 16}rem`);
    }
  }
  console.log(`${name}: ${offGrid} off-4px values, ${rawHex} raw hex colors, ${fixed} fixed-layout rules`);
  if (details.length) console.log('  Details: ' + details.join(' | '));
}

const files = process.argv.slice(2);
if (files.length) {
  for (const file of files) {
    audit(file, parseCssDecls(fs.readFileSync(file, 'utf8')));
  }
} else {
  audit('Before (raw Figma CSS)', rawFigma);
  audit('After (tokenized CSS)', cleanSpec);
}
