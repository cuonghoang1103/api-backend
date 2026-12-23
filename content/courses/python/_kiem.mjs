/**
 * python/_kiem.mjs — kiểm riêng cho khoá Python (bộ kiểm chung không đọc hiểu được cách viết khối của khoá này).
 *     node content/courses/python/_kiem.mjs [--link]
 * 1. gạch chéo ngược đơn trong template literal (JS nuốt mất) — đọc bằng cây cú pháp, không đoán theo dòng
 * 2. cặp [EN, VI]: bản EN còn chữ Việt, bản VI giống hệt bản EN, số khối mã hai bản lệch nhau
 * 3. gạch ngang dài trong câu chữ · dấu ⟦ hay ||| còn sót · ký tự * dùng để in nghiêng
 * 4. quiz: đáp án đúng là câu dài nhất, vị trí đáp án, lời giải gọi tên phương án bằng chữ cái
 * 5. --link: mọi liên kết ngoài trả 200; liên kết trong trang trỏ tới khoá có thật
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('typescript');
const thu = new URL('./', import.meta.url);
const loi = []; const bao = (...x) => loi.push(x.join(' · '));
const VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i;

for (const f of fs.readdirSync(thu).filter((x) => /^s\d\d-.*\.mjs$/.test(x))) {
  const src = fs.readFileSync(new URL(f, thu), 'utf8');
  const cay = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true);
  const dong = (n) => `${f}:${cay.getLineAndCharacterOfPosition(n.getStart()).line + 1}`;
  (function di(n) {
    if (ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) {
      const m = n.getText().replace(/\\[\\$`]/g, '').match(/\\./); if (m) bao(dong(n), 'gạch chéo đơn', m[0]);
    }
    ts.forEachChild(n, di);
  })(cay);
}

const khoa = (await import('../python.mjs')).default; const links = new Map(); const vt = [0, 0, 0, 0]; let cau = 0, dai = 0, soan = 0;
const chu = (h) => h.replace(/<pre>[\s\S]*?<\/pre>|<div class="(?:out|diagram)">[\s\S]*?<\/div>|<code>[\s\S]*?<\/code>/g, ' ` ').replace(/<[^>]+>/g, '\n').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
for (const s of khoa.sections) for (const l of s.lessons) {
  if (/This lesson is being written/.test(l.content)) continue; soan++;
  if (/^py-0-[89]-/.test(l.slug)) continue;
  const [en, vi] = l.content.split('<div class="ml-vi">');
  for (const d of chu(en).split('\n')) { const sach = d.replace(/“[^”]*”|"[^"]*"/g, ''); if (VI.test(sach)) bao(l.slug, 'EN còn chữ Việt', d.trim().slice(0, 90)); }
  for (const the of ['<pre>', 'class="out"', '<li>', '<tr>', '<h3>', 'class="diagram"', 'class="kv"']) { const a = en.split(the).length, b = vi.split(the).length; if (a !== b) bao(l.slug, 'EN/VI lệch', the, a - 1, b - 1); }
  for (const [n, h] of [['EN', en], ['VI', vi]]) {
    const t = chu(h).replace(/^\s*\d+\.\d+ —.*$/gm, '').replace(/(Trap|Bẫy) —/g, '');
    if (/[—–]/.test(t)) bao(l.slug, n, 'gạch ngang dài', t.match(/.{0,40}[—–].{0,30}/)[0]);
    if (/⟦|⟧|\|\|\|/.test(h)) bao(l.slug, n, 'còn dấu hai thứ tiếng');
    if (/\*\*/.test(t)) bao(l.slug, n, 'dấu ** còn sót', t.match(/.{0,30}\*\*.{0,30}/)[0]);
    if (/(^|[\s(])\*[^*\s][^*\n]*\*/.test(t)) bao(l.slug, n, 'dấu * in nghiêng', t.match(/(^|[\s(])\*[^*\s][^*\n]*\*/)[0]);
  }
  const doan = (h) => [...h.matchAll(/<(p|li|td)>([\s\S]*?)<\/\1>/g)].map((m) => m[2]);
  const A = doan(en), B = doan(vi); A.forEach((x, i) => { const t = chu(x); if (x === B[i] && t.replace(/[`\s]/g, '').length > 25) bao(l.slug, 'VI giống hệt EN', t.trim().slice(0, 80)); });
  for (const m of l.content.matchAll(/href="([^"]+)"/g)) links.set(m[1], l.slug);
  for (const q of l.quiz?.questions ?? []) {
    cau++; vt[q.correctIndex]++; const [L, M] = [0, 1].map((n) => q.options.map((o) => (o.split('|||')[n] ?? o.split('|||')[0]).length));
    if ([L, M].some((x) => x[q.correctIndex] > Math.max(...x.filter((_, i) => i !== q.correctIndex)))) dai++;
    if (new Set(q.options).size !== q.options.length) bao(l.slug, 'phương án trùng', q.question.slice(0, 60));
    if (/\b(answer|option|đáp án|phương án)\s+[A-D]\b/i.test(q.explanation)) bao(l.slug, 'lời giải gọi chữ cái', q.question.slice(0, 60));
  }
}
console.log(`${soan} bài đã soạn · ${cau} câu quiz · đúng là câu dài nhất ${dai} (${Math.round((100 * dai) / cau)}%) · vị trí ${vt} · ${links.size} liên kết`);
if (process.argv.includes('--link')) for (const [u, bai] of links) {
  if (/^https?:/.test(u)) { const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' }, redirect: 'follow' }).catch((e) => ({ status: e.message })); if (r.status !== 200) bao(bai, 'link', r.status, u); else if (u.includes('#')) { const t = await r.text(); if (!t.includes(`id="${decodeURIComponent(u.split('#')[1])}"`)) bao(bai, 'không thấy neo', u); } } else { const k = u.match(/^\/courses\/([^/?#]+)/)?.[1]; if (!k || !fs.existsSync(new URL(`../${k}.mjs`, thu))) bao(bai, 'link trong', u); }
}
loi.forEach((x) => console.log('❌', x)); console.log(loi.length ? `❌ ${loi.length} lỗi` : '✅ sạch'); process.exit(loi.length ? 1 : 0);
