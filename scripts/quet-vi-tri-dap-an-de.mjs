// CHỈ ĐỌC: phân bố vị trí đáp án đúng của mọi đề thi (WEB-23, 22/12/2026)
import { readdirSync, writeFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url'; import path from 'node:path';
const D = path.resolve(import.meta.dirname, '../content/exams'); const R = []; const khoa = new Map(); const loi = [];
for (const f of readdirSync(D).filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) {
  let m; try { m = (await import(pathToFileURL(path.join(D, f)).href)).default; } catch (e) { loi.push(f); continue; }
  const ds = Array.isArray(m) ? m : m?.exams ?? m?.papers ?? [m];
  for (const e of ds) { if (!e || typeof e !== 'object') continue; for (const k of Object.keys(e)) khoa.set(k, (khoa.get(k) ?? 0) + 1);
    const Q = e.questions ?? (e.sections ?? []).flatMap((s) => s.questions ?? []); const c = [0, 0, 0, 0, 0, 0]; let n = 0, nhieu = 0, anh = 0, bai = 0, dai = 0, vt = 0;
    for (const q of Q) { const o = q.options; const ci = Array.isArray(q.correctIndexes) ? q.correctIndexes : typeof q.correctIndex === 'number' ? [q.correctIndex] : []; if (!Array.isArray(o) || o.length < 3 || !ci.length) continue; if (ci.length > 1) { nhieu++; continue; }
      n++; c[Math.min(5, ci[0])]++; const s = JSON.stringify([q.prompt ?? q.question ?? q.content, q.images, q.image, q.imageUrl, q.promptImages]); if (/<img|\.(png|jpe?g|webp)/i.test(s)) anh++;
      const L = o.map((x) => String(typeof x === 'string' ? x : x?.text ?? '').split('|||').pop().replace(/<[^>]+>/g, '').length); if (L[ci[0]] > Math.max(...L.filter((_, i) => i !== ci[0]))) dai++;
      if (/all of the (above|other)|none of the|both [a-d] and|cả [a-d] và|tất cả (các )?(đáp án|phương án|ý)|không (có )?(đáp án|ý) nào|[A-D] (và|and) [A-D]\b/i.test(JSON.stringify(o))) vt++; }
    if (n >= 5) R.push({ f, code: e.code ?? e.slug ?? '', ten: String(e.title ?? '').split('|||').pop().slice(0, 60), loai: e.examType ?? e.type ?? e.kind ?? '', nguon: e.source ?? e.origin ?? '', c, n, nhieu, anh, dai, vt, max: Math.max(...c) / n });
  } }
console.log('khoá trường', [...khoa].sort((a, b) => b[1] - a[1]).slice(0, 30).map((x) => x.join(':')).join(' ')); console.log('đề', R.length, 'lỗi', loi.length, loi.slice(0, 4));
writeFileSync(process.argv[2], JSON.stringify(R));
