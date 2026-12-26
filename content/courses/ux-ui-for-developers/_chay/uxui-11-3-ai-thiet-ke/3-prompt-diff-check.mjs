// audit.mjs: node audit.mjs draft.html (no args = demo)
import fs from 'node:fs';
const lum = (hex) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
function audit(src) {
  const css = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  const html = src.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  const root = css.match(/:root\s*\{([^}]*)\}/)?.[1] ?? '';
  const vars = Object.fromEntries([...root.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-f]{3,6})\b/gi)].map((m) => [m[1], m[2]]));
  const val = (v) => (v?.startsWith('var(') ? vars[v.slice(4, -1).trim()] : v);
  const body = css.replace(/:root\s*\{[^}]*\}/g, '');
  const out = [];
  for (const [, sel, blk] of body.matchAll(/([^{}@]+)\{([^}]+)\}/g)) {
    const fg = val(blk.match(/(?:^|[;\s])color\s*:\s*(#[0-9a-f]{3,6}|var\(--[\w-]+\))/i)?.[1]);
    if (!fg) continue;
    const bg = val(blk.match(/background(?:-color)?\s*:\s*(#[0-9a-f]{3,6}|var\(--[\w-]+\))/i)?.[1]) ?? vars['--surface'] ?? '#fff';
    if (ratio(fg, bg) < 4.5) out.push(`contrast FAIL (${sel.trim()}): ${ratio(fg, bg).toFixed(2)}:1 < 4.5:1`);
  }
  const hexes = body.replace(/[^{}]+(?=\{)/g, '').match(/#[0-9a-f]{3}(?:[0-9a-f]{3})?\b/gi) ?? [];
  if (hexes.length) out.push(`tokens FAIL: ${hexes.length} raw hex outside :root`);
  const off = [...body.matchAll(/(?:^|[;{\s])(?:padding|margin|gap)[^:]*:\s*([^;}]+)/g)]
    .flatMap((m) => [...m[1].matchAll(/(\d+)px/g)].map((x) => +x[1])).filter((p) => p > 2 && p % 4);
  if (off.length) out.push(`spacing FAIL: off 4px scale (${off.join('px, ')}px)`);
  if (/<div\b[^>]*\bonclick=/i.test(html)) out.push('semantics FAIL: clickable <div>');
  if (/outline:\s*none/i.test(body) && !/:focus-visible/.test(body)) out.push('focus FAIL: outline:none without :focus-visible');
  const dims = [...body.matchAll(/(?:^|[;{\s])(?:min-)?(?:width|height)\s*:\s*(\d+)px/g)].map((m) => +m[1]);
  if (dims.length && Math.min(...dims) < 24) out.push(`target FAIL: ${Math.min(...dims)}px < 24px (WCAG 2.2 AA)`);
  const miss = ['loading', 'empty', 'error'].filter((s) => !new RegExp(`\\b${s}\\b`, 'i').test(html));
  if (miss.length) out.push(`states FAIL: missing ${miss.join(', ')}`);
  return out;
}
const run = (k, s) => {
  const e = audit(s);
  console.log(`${k} (${e.length} issues):\n` + (e.length ? e.map((x) => '  - ' + x).join('\n') : '  PASS: all checks clean'));
};
const f = process.argv[2];
if (f) run(f, fs.readFileSync(f, 'utf8'));
else {
  run('BEFORE', '<style>.card{padding:18px;color:#94a3b8;background:#fff}.btn{width:20px;height:20px;outline:none}</style><div class="card"><div class="btn" onclick="save()">Save</div></div>');
  run('AFTER', '<style>:root{--surface:#fff;--ink:#1d2320;--accent:#0f6e56}.card{padding:16px;color:var(--ink);background:var(--surface)}.btn{min-width:44px;min-height:44px}.btn:focus-visible{outline:3px solid var(--accent)}</style><section class="card" data-states="default loading empty error"><button type="button" class="btn">Save</button></section>');
}
