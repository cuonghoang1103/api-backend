// node chay/1-drift-audit-en.mjs [folder]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const lum = (h) => [1, 3, 5].reduce((a, i, k) => {
  const x = h.length === 4 ? h.replace(/[\da-f]/gi, '$&$&') : h;
  const s = parseInt(x.slice(i, i + 2), 16) / 255;
  return a + [.2126, .7152, .0722][k] * (s <= .03928 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4);
}, 0);
const cr = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
const vars = (s) => Object.fromEntries([...s.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const res = (v, t) => v?.trim().replace(/^var\((--[\w-]+)\)$/, (_, k) => t[k] ?? '');

export function auditDirEn(dir) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.css')).sort();
  const tok = files.includes('tokens.css') ? fs.readFileSync(`${dir}/tokens.css`, 'utf8') : '';
  const dk = tok.match(/prefers-color-scheme:\s*dark\)\s*\{([\s\S]*?\})\s*\}/)?.[1] ?? '';
  const light = vars(dk ? tok.replace(dk, '') : tok), dark = dk ? { ...light, ...vars(dk) } : null;
  let hex = 0, decls = 0, fail = 0, total = 0;
  const acc = new Set(), hs = new Set(), rs = new Set(), bf = new Set(), btns = [], lines = [];
  if (light['--color-accent']) bf.add('tokens.css');
  for (const f of files.filter((x) => x !== 'tokens.css')) {
    const css = fs.readFileSync(`${dir}/${f}`, 'utf8');
    hex += (css.match(/#[\da-f]{3,6}\b/gi) ?? []).length;
    for (const [, sel, b] of css.matchAll(/(\.[\w-]+)\s*\{([^}]+)\}/g)) {
      if (!/(btn|cta|alt)/i.test(sel)) continue;
      const g = (p) => b.match(new RegExp(`(?:^|;)\\s*${p}:\\s*([^;]+)`))?.[1]?.trim();
      const h = res(g('height'), light), r = res(g('border-radius'), light);
      if (h) hs.add(h); if (r) rs.add(r);
      const bg = g('background'), fg = g('color');
      if (!bg || !fg) continue;
      const bgL = res(bg, light);
      if (bgL && !/cancel|secondary|danger/i.test(sel)) acc.add(bgL.toLowerCase());
      if (/#[\da-f]{3,6}\b/i.test(bg) && !/cancel/i.test(sel)) { bf.add(f); decls++; }
      btns.push({ f, sel, bg, fg });
    }
  }
  for (const [m, t] of tok ? [['light', light], ['dark', dark]] : [['light', light]]) {
    if (!t) { fail++; total++; lines.push(`  ${m.padEnd(5)}  below AA  missing dark @media block`); continue; }
    for (const b of btns) {
      const bg = res(b.bg, t), fg = res(b.fg, t), c = bg && fg ? cr(bg, fg) : 0, ok = c >= 4.5;
      total++; if (!ok) fail++;
      if (tok || !ok) lines.push(`  ${m.padEnd(5)}  ${ok ? 'meets AA' : 'below AA'}  ${b.f} ${b.sel} (${fg || '?'} on ${bg || '?'}): ${c.toFixed(2)}:1`);
    }
  }
  const brandNote = decls ? `${decls} rules` : [...bf].join(', ');
  const fileWord = bf.size === 1 ? 'file' : 'files';
  console.log(`Files: ${files.length} | Raw hex: ${hex} | Accents: ${acc.size} (${[...acc].join(', ')})
Heights: ${hs.size} (${[...hs].join(', ')}) | Radii: ${rs.size} (${[...rs].join(', ')})
Below AA 4.5:1: ${fail} of ${total} | Brand edit: ${bf.size} ${fileWord} (${brandNote})
${lines.join('\n')}`.trim());
}

const here = path.dirname(fileURLToPath(import.meta.url));
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  auditDirEn(process.argv[2] || path.join(here, 'broken'));
}
