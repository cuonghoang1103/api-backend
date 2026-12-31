// Đếm quiz khoá học mà đáp án đúng lộ vì dài hơn hẳn phương án sai.
//   node scripts/kiem-do-dai-dap-an.mjs [khoá…]            bảng tổng
//   node scripts/kiem-do-dai-dap-an.mjs --chi-tiet <khoá>  in từng câu còn lộ
// "dấu": chỉ riêng đáp án đúng có (hoặc thiếu) dấu chấm cuối câu, cũng là một cách lộ.
// "dài nhất": một mình đáp án đúng dài nhất (ngẫu nhiên ≈ 25 %). "lộ rõ": dài từ 1,25 lần phương án sai dài nhất.
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const GOC = fileURLToPath(new URL('../content/courses/', import.meta.url));
const ts = process.argv.slice(2), chiTiet = ts.includes('--chi-tiet'), chon = ts.filter((x) => !x.startsWith('--'));
const tach = (o, n) => { const p = String(o?.text ?? o).split('|||'); return p[n] ?? p[0]; };
const kq = [];
for (const f of fs.readdirSync(GOC).filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) {
  const k = f.replace('.mjs', ''); if (chon.length && !chon.includes(k)) continue;
  let c; try { c = (await import(pathToFileURL(GOC + f).href)).default; } catch (e) { if (chon.length) throw e; continue; }
  const d = { k, cau: 0, en: [0, 0], vi: [0, 0], dau: 0 };
  for (const s of c?.sections || []) for (const l of s.lessons || []) {
    const q = l.quiz?.questions || l.questions || l.quiz; if (!Array.isArray(q)) continue;
    q.forEach((x, n) => {
      const o = x.options, i = x.correctIndex; if (!Array.isArray(o) || !Number.isInteger(i)) return; d.cau++;
      for (const [ten, ng] of [['en', 0], ['vi', 1]]) {
        const L = o.map((y) => tach(y, ng).length), m = Math.max(...L.filter((_, j) => j !== i));
        const C = o.map((y) => /[^.]\.$/.test(tach(y, ng).trim())); if (C.every((c, j) => j === i || c !== C[i])) { if (ng) d.dau++; if (chiTiet) console.log(`${l.slug ?? l.title} câu ${n + 1} [${ten}] dấu chấm cuối chỉ khác ở đáp án đúng`); }
        if (L[i] > m) d[ten][0]++;
        if (L[i] >= 1.25 * m) { d[ten][1]++; if (chiTiet) console.log(`${l.slug ?? l.title} câu ${n + 1} [${ten}] ${L.join('/')} đúng ở ${i}`); }
      }
    });
  }
  if (d.cau) kq.push(d);
}
const pt = (a, b) => `${Math.round((100 * a) / b)}%`.padStart(4);
console.log('  câu | VI dài nhất, lộ rõ | EN dài nhất, lộ rõ | dấu | khoá');
for (const d of kq.sort((a, b) => b.vi[1] / b.cau - a.vi[1] / a.cau)) console.log(String(d.cau).padStart(5), '|', pt(d.vi[0], d.cau), pt(d.vi[1], d.cau), '|', pt(d.en[0], d.cau), pt(d.en[1], d.cau), '|', pt(d.dau, d.cau), '|', d.k);
