import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as acorn from 'acorn';

/**
 * 'EN|||VI' rồi nối thêm chữ: lúc tách vế, phần nối chỉ còn dính vào vế VI, vế EN bị cụt mà không ai thấy (23/12/2026: 159 dòng nguồn FLM).
 * Báo mọi chỗ nối chữ (không phải thẻ HTML) vào ngay sau, hoặc ngay trước, một chuỗi/hằng có "|||". Muốn nối thì viết hai hằng _EN và _VI.
 */
export function noiSaiHaiVe(ma) {
  const cay = acorn.parse(ma, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true });
  const quet = (n, fn) => { if (!n || typeof n.type !== 'string') return; fn(n); for (const k in n) { if (k === 'type') continue; const v = n[k]; if (Array.isArray(v)) v.forEach((x) => quet(x, fn)); else if (v && typeof v.type === 'string') quet(v, fn); } };
  const hang = new Map();
  // Biểu thức chuỗi → các mảnh: { chu } là chữ biết trước, { an } là phần chỉ biết lúc chạy.
  const manh = (n) => {
    if (n.type === 'Literal' && typeof n.value === 'string') return [{ chu: n.value }];
    if (n.type === 'TemplateLiteral') return n.quasis.flatMap((q, i) => [{ chu: q.value.cooked }, ...(n.expressions[i] ? manh(n.expressions[i]) : [])]);
    if (n.type === 'BinaryExpression' && n.operator === '+') return [...manh(n.left), ...manh(n.right)];
    if (n.type === 'Identifier' && hang.has(n.name)) return [{ chu: hang.get(n.name), hang: n.name }];
    return [{ an: true }];
  };
  quet(cay, (n) => { if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.init?.type === 'Literal' && String(n.init.value).includes('|||')) hang.set(n.id.name, n.init.value); });
  const loi = []; if (!hang.size) return loi;
  quet(cay, (n) => {
    if (n.type !== 'TemplateLiteral' && !(n.type === 'BinaryExpression' && n.operator === '+')) return;
    const m = manh(n);
    m.forEach((x, i) => {
      if (!x.hang) return;
      const sau = m[i + 1]; const truoc = m[i - 1];
      const dinhSau = sau && !/>\s*$/.test(x.chu) && (sau.an || !/^\s*(?:<|\|\|\||$)/.test(sau.chu));
      const dinhTruoc = truoc && !/^\s*</.test(x.chu) && (truoc.an || !/(?:>|^)\s*$/.test(truoc.chu));
      if (dinhSau || dinhTruoc) loi.push(`${x.hang}: ${ma.slice(n.start, n.end).slice(0, 60).replace(/\n/g, ' ')}`);
    });
  });
  return [...new Set(loi)];
}

test('noiSaiHaiVe: bắt đúng chỗ nối chữ vào hằng "EN|||VI"', () => {
  const N = "const N = 'Source|||Nguồn';\n";
  assert.equal(noiSaiHaiVe(`${N}const a = '<p>' + N + ' · buổi ' + x + '</p>';`).length > 0, true);
  assert.equal(noiSaiHaiVe(`${N}const a = \`<p>\${N} — CLO</p>\`;`).length, 1);
  assert.equal(noiSaiHaiVe(`${N}const a = \`<p>Buổi \${N}</p>\`;`).length, 1);
  assert.deepEqual(noiSaiHaiVe(`${N}const a = '<p>' + N + '</p>'; const b = \`<li>\${N}</li>\`;`), []);
  assert.deepEqual(noiSaiHaiVe("const S = '<div>a|||b</div>';\nconst a = `x ${S} y` + S + 'z';"), []);
});

test('content/: không chỗ nào nối chữ vào hằng "EN|||VI"', () => {
  const goc = path.join(import.meta.dirname, '..', 'content'); const loi = [];
  const di = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/^(?:node_modules|_demo|lab)$/.test(e.name)) di(p); } else if (e.name.endsWith('.mjs')) { const ma = fs.readFileSync(p, 'utf8'); if (!/^(?:export )?const \w+ = ['"`][^\n]*\|\|\|/m.test(ma)) continue; for (const l of noiSaiHaiVe(ma)) loi.push(`${path.relative(goc, p)} — ${l}`); } } };
  for (const a of ['academy', 'courses']) di(path.join(goc, a));
  assert.deepEqual(loi, []);
});
