// Áp tu-dien-en.mjs vào mã nguồn, CHỈ ở vế tiếng Anh của thân bài.
//   node scripts/quiz-viet-lai/ap-tu-dien-en.mjs [khoá …] [--ghi] [--tach] [--tu tep.json]   (--tach: đoạn dùng chung ghi thành 'EN|||VI', khoá phải có ve() lúc ghép hai khối)
// --tu: dùng bản dịch tay { khoá: { 'nguyên đoạn': 'English' } } thay cho tu-dien-en.mjs; bản dịch mở đầu bằng ⌫ thì nuốt khoảng trắng đứng trước đoạn.
// Biết một đoạn thuộc vế nào: mốc ml-en/ml-vi ngay trong chuỗi, bên trái "|||", hoặc dựng khoá ra rồi tìm chính đoạn đó (kèm chữ quanh nó) trong
// các khối ml-en và ml-vi. Đoạn có mặt ở CẢ HAI vế (hằng số, hàm dựng thẻ dùng chung) không đụng tới: in ra để tách tay. Xong phải so vế VI với bản gốc.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { cayTep } from './chung.mjs';
import { dichDoan } from './tu-dien-en.mjs';
import * as acorn from 'acorn';

const GOC = path.resolve(import.meta.dirname, '../..');
const VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i;
const GHI = process.argv.includes('--ghi'); const TACH = process.argv.includes('--tach'); const iTu = process.argv.indexOf('--tu'); const TU = iTu > 0 ? JSON.parse(readFileSync(process.argv[iTu + 1], 'utf8')) : null; const chon = process.argv.slice(2).filter((x, i) => !x.startsWith('--') && i + 2 !== iTu + 1);
const dich = (k, t) => (TU ? TU[k] && Object.hasOwn(TU[k], t.trim()) && TU[k][t.trim()] : dichDoan(k, t));
const khoa = chon.length ? chon : TU ? Object.keys(TU) : ['courses', 'academy'].flatMap((a) => readdirSync(path.join(GOC, 'content', a)).filter((f) => f.endsWith('.mjs')).map((f) => `${a}/${f.slice(0, -4)}`));
/** Tách thân bài thành phần ngoài + ml-en và phần ml-vi. */
function tachVe(h) {
  const re = /<(\/?)(div|span|section|p)\b([^>]*)>/g; let m; let ten = null, sau = 0, dau = 0, ngon = ''; const ra = { en: [], vi: [] };
  while ((m = re.exec(h))) {
    if (!ten) { const x = !m[1] && /\bml-(en|vi)\b/.exec(m[3]); if (x) { ten = m[2]; ngon = x[1]; sau = 1; dau = m.index; } } else if (m[2] === ten) { sau += m[1] ? -1 : 1; if (!sau) { ra[ngon].push(h.slice(dau, re.lastIndex)); ten = null; } }
  }
  return ra;
}
const sua = new Map(); const chung = {}; const dem = {};
for (const k of khoa) {
  const spec = (await import(pathToFileURL(path.join(GOC, 'content', k + '.mjs')).href)).default; const H = { en: [], vi: [] };
  for (const s of spec.sections || spec.course?.sections || []) for (const l of s.lessons || []) if (typeof l.content === 'string') { const x = tachVe(l.content); H.en.push(...x.en); H.vi.push(...x.vi); }
  const en = H.en.join('\0'), vi = H.vi.join('\0');
  for (const { tep, chu } of cayTep(k)) {
    if (!/\/content\/(courses|academy)\//.test(tep)) continue;
    const lit = []; const vaiTro = []; // bi(en, vi) và cặp [en, vi]: vị trí nói lên ngôn ngữ
    const cap = (x) => { if (x.length === 2 && x.every((z) => z && z.end - z.start > 80 && /Literal$|BinaryExpression/.test(z.type))) vaiTro.push([x[0].start, x[0].end, 'en'], [x[1].start, x[1].end, 'vi']); };
    const di = (n) => { if (!n || typeof n.type !== 'string') return; if (n.type === 'ArrayExpression') cap(n.elements); if (n.type === 'CallExpression' && n.callee.name === 'bi') cap(n.arguments); if (n.type === 'Literal' && typeof n.value === 'string') lit.push([n.start + 1, n.end - 1, chu[n.start]]); if (n.type === 'TemplateLiteral') for (const q of n.quasis) lit.push([q.start, q.end, '`', n.start, n.end]); for (const x in n) { if (x === 'type') continue; const v = n[x]; if (Array.isArray(v)) v.forEach(di); else if (v && typeof v.type === 'string') di(v); } };
    di(acorn.parse(chu, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true }));
    // Hai vế chép y nguyên một bảng: xem các câu khác trong cùng chuỗi chỉ có ở vế nào.
    const nho = new Map(); const cuaChuoi = (A, B) => {
      if (!nho.has(A)) { let e = 0, v = 0; for (const m of chu.slice(A, B).matchAll(/(?<=>)[^<>\n`$\\]{25,}(?=<)/g)) { const x = en.includes(m[0]), y = vi.includes(m[0]); if (x && !y) e++; if (y && !x) v++; } nho.set(A, e > 2 * v ? 'en' : v > 2 * e ? 'vi' : vaiTro.find((x) => x[0] <= A && A < x[1])?.[2] ?? 'chung'); }
      return nho.get(A);
    };
    for (const [a, b, q, A = a, B = b] of lit) {
      const s = chu.slice(a, b); if (!TU && !VI.test(s)) continue;
      const moc = [...chu.slice(A, B).matchAll(/ml-(en|vi)\\?"/g)].map((m) => [m.index + A - a, m[1]]); const song = moc.length > 0;
      for (const m of s.matchAll(/(?<=>|^|\\n|\n|\|\|\|)(?:(?!\\n|\|\|\|)[^<>\n])+/g)) {
        const t = m[0]; if (!TU && !VI.test(t)) continue;
        const that = t.replace(/\\(['"`$\\])/g, '$1'); let d = dich(k, that); if (!d) continue;
        let ngon;
        if (s.startsWith('|||', m.index + t.length)) ngon = 'en'; else if (s.slice(0, m.index).endsWith('|||')) ngon = 'vi';
        else if (song) ngon = moc.filter((x) => x[0] < m.index).at(-1)?.[1];
        if (!ngon) {
          const giai = (x) => x.replace(/\\n/g, '\n').replace(/\\(['"`$\\])/g, '$1');
          const co = (r) => { const w = giai(s.slice(Math.max(0, m.index - r), m.index)).replace(/^\\/, '') + that + giai(s.slice(m.index + t.length, m.index + t.length + r)).replace(/\\$/, ''); return [en.includes(w), vi.includes(w)]; };
          let r = [160, 60, 20, 0].map(co).find((x) => x[0] || x[1]); if (!r) continue; ngon = r[0] && r[1] ? cuaChuoi(A, B) : r[0] ? 'en' : 'vi';
        }
        if (ngon === 'vi') continue;
        if (ngon === 'chung' && !TACH) { (chung[k] ??= new Map()).set(that.trim(), path.relative(GOC, tep) + ':' + chu.slice(0, a + m.index).split('\n').length); continue; }
        const dau = d.startsWith('⌫') ? 0 : t.match(/^\s*/)[0].length; d = d.replace(/^⌫/, ''); const cuoi = t.match(/\s*$/)[0].length;
        const M = sua.get(tep) ?? sua.set(tep, { chu, X: new Map() }).get(tep);
        if (!M.X.has(a + m.index)) { M.X.set(a + m.index, [a + m.index + dau, a + m.index + t.length - cuoi, (ngon === 'chung' ? d + '|||' + that.trim() : d).replace(/\\/g, '\\\\').split(q).join('\\' + q)]); dem[k] = (dem[k] || 0) + 1; }
      }
    }
  }
}
for (const [tep, { chu, X }] of sua) { let c = chu; for (const [x, y, v] of [...X.values()].sort((p, q) => q[0] - p[0])) c = c.slice(0, x) + v + c.slice(y); if (GHI) writeFileSync(tep, c); }
console.log('đổi', Object.values(dem).reduce((x, y) => x + y, 0), 'chỗ,', sua.size, 'tệp', JSON.stringify(dem));
for (const k in chung) console.log('DÙNG CHUNG', k, chung[k].size, [...chung[k]].map(([t, n]) => `${t.slice(0, 40)} (${n})`).join(' ¦ '));
