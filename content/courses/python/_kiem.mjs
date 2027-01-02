/**
 * python/_kiem.mjs — kiểm riêng cho khoá Python (bộ kiểm chung không đọc hiểu được cách viết khối của khoá này).
 *     node content/courses/python/_kiem.mjs --py <python3.13+> [--link]
 * 1. gạch chéo ngược đơn trong template literal (JS nuốt mất) — đọc bằng cây cú pháp, không đoán theo dòng
 * 2. cặp [EN, VI]: bản EN còn chữ Việt, bản VI giống hệt bản EN, số khối mã hai bản lệch nhau
 *    Khối slide chèn trước bài (giang/) được tách ra và so riêng: slide EN với slide VI, bài EN với bài VI
 * 3. gạch ngang dài trong câu chữ · dấu ⟦ hay ||| còn sót · ký tự * dùng để in nghiêng
 * 4. quiz: đáp án đúng là câu dài nhất, vị trí đáp án, lời giải gọi tên phương án bằng chữ cái
 * 5. khối mã (_kiem.py): cú pháp dùng trước khi dạy, tên tệp che thư viện chuẩn, dòng quá 84 ký tự, lệnh thiếu bản Windows
 * 6. phần thực hành: có dữ liệu + kết quả để tự chấm ngay trong đề, không bắt mở lời giải
 * 7. --link: mọi liên kết ngoài trả 200; liên kết trong trang trỏ tới khoá có thật
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GIANG } from './giang/index.mjs';
import { tachPhan } from '../_chung/slide-hai-tieng.mjs';
const ts = createRequire(import.meta.url)('typescript');
const thu = new URL('./', import.meta.url);
const loi = []; const bao = (...x) => loi.push(x.join(' · '));
const VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i;

for (const f of fs.readdirSync(thu).filter((x) => /^s\d\d.*\.mjs$/.test(x))) {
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

/** Khoá chưa có trên nhánh này: tìm bài ở nhánh đang chờ gộp. */
const CHO_GOP = { 'forward-deployed-engineer': 'web/luot15-2312' };
const khoa = (await import('../python.mjs')).default; const links = new Map(); const vt = [0, 0, 0, 0]; let cau = 0, dai = 0, soan = 0;
const chu = (h) => h.replace(/<pre>[\s\S]*?<\/pre>|<div class="(?:out|diagram)">[\s\S]*?<\/div>|<code>[\s\S]*?<\/code>/g, ' ` ').replace(/<[^>]+>/g, '\n').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
for (const s of khoa.sections) for (const l of s.lessons) {
  if (/This lesson is being written/.test(l.content)) continue; soan++;
  if (/^py-0-[89]-/.test(l.slug)) continue;
  for (const { ten, en, vi } of tachPhan(l.content, GIANG[l.slug])) { const cho = ten === 'slide' ? `${l.slug} (slide)` : l.slug;
  for (const d of chu(en).split('\n')) { const sach = d.replace(/“[^”]*”|"[^"]*"/g, ''); if (VI.test(sach)) bao(cho, 'EN còn chữ Việt', d.trim().slice(0, 90)); }
  for (const the of ['<pre>', 'class="out"', '<li>', '<tr>', '<h3>', 'class="diagram"', 'class="kv"']) { const a = en.split(the).length, b = vi.split(the).length; if (a !== b) bao(cho, 'EN/VI lệch', the, a - 1, b - 1); }
  for (const [n, h] of [['EN', en], ['VI', vi]]) {
    const t = chu(h).replace(/^\s*\d+\.\d+ —.*$/gm, '').replace(/(Trap|Bẫy) —/g, '');
    if (/[—–]/.test(t)) bao(cho, n, 'gạch ngang dài', t.match(/.{0,40}[—–].{0,30}/)[0]);
    if (/⟦|⟧|\|\|\|/.test(h)) bao(cho, n, 'còn dấu hai thứ tiếng');
    if (/\*\*/.test(t)) bao(cho, n, 'dấu ** còn sót', t.match(/.{0,30}\*\*.{0,30}/)[0]);
    if (/(^|[\s(])\*[^*\s][^*\n]*\*/.test(t)) bao(cho, n, 'dấu * in nghiêng', t.match(/(^|[\s(])\*[^*\s][^*\n]*\*/)[0]);
  }
  const doan = (h) => [...h.matchAll(/<(p|li|td)>([\s\S]*?)<\/\1>/g)].map((m) => m[2]);
  const A = doan(en), B = doan(vi); A.forEach((x, i) => { const t = chu(x); if (x === B[i] && t.replace(/[`\s]/g, '').length > 25) bao(cho, 'VI giống hệt EN', t.trim().slice(0, 80)); });
  }
  for (const m of l.content.matchAll(/href="([^"]+)"/g)) links.set(m[1], l.slug);
  for (const q of l.quiz?.questions ?? []) {
    cau++; vt[q.correctIndex]++; const [L, M] = [0, 1].map((n) => q.options.map((o) => (o.split('|||')[n] ?? o.split('|||')[0]).length));
    if ([L, M].some((x) => x[q.correctIndex] > Math.max(...x.filter((_, i) => i !== q.correctIndex)))) dai++;
    if (new Set(q.options).size !== q.options.length) bao(l.slug, 'phương án trùng', q.question.slice(0, 60));
    if (/\b(answer|option|đáp án|phương án)\s+[A-D]\b/i.test(q.explanation)) bao(l.slug, 'lời giải gọi chữ cái', q.question.slice(0, 60));
  }
}
// ─── khối mã + phần thực hành ───
const { KHOI, KHOI_MA, BAI } = await import('./_chung.mjs');
// Code Lab của khoá (content/codelab/python-practice): mã khởi đầu + lời giải cũng chỉ được dùng thứ đã dạy tới bài đó
const LAB = new URL('../../codelab/python-practice/', thu);
if (fs.existsSync(LAB)) for (const f of fs.readdirSync(LAB).filter((x) => /^python-practice__.*\.json$/.test(x))) {
  const m = JSON.parse(fs.readFileSync(new URL(f, LAB), 'utf8'));
  for (const [i, e] of m.exercises.entries()) for (const [loai, ds] of [['khởi đầu', e.starterCodeJson], ['lời giải', e.solutionCodeJson]]) KHOI.push({ id: `${m.moduleSlug.slice(3).split('-').slice(0, 2).join('-')}-codelab đề ${i + 1} ${loai}`, tep: Object.fromEntries(ds.map((b) => [b.name, b.code])), lenh: [] });
}
const PY = process.argv.includes('--py') ? process.argv[process.argv.indexOf('--py') + 1] : 'python3';
// Có hạn giờ: 02/01/2027 tiến trình con nằm chờ stdin 30 phút dưới tải nặng, cả bộ kiểm treo theo (WEB-162).
const chayPy = () => spawnSync(PY, ['-I', fileURLToPath(new URL('_kiem.py', thu))], { input: JSON.stringify({ khoi: KHOI, ma: KHOI_MA }), encoding: 'utf8', timeout: 90_000 });
let r = chayPy();
if (r.error?.code === 'ETIMEDOUT') r = chayPy();
if (r.status !== 0) bao('không chạy được _kiem.py', String(r.stderr).slice(-300)); else JSON.parse(r.stdout).loi.forEach((x) => bao(x));
/** Thực hành không có kết quả in ra để so (tự chấm bằng mắt ngay trên máy). */
const TU_XEM = new Set(['py-11-1-thiet-ke-cong-cu', 'py-11-4-test-va-tong-ket', 'py-0-1-cai-dat']);
for (const b of BAI) {
  if (b.lab && !b.lab.giai?.some((x) => x.thu) && !TU_XEM.has(b.slug)) bao(b.slug, 'thực hành chưa có dữ liệu và kết quả để tự chấm');
  if (/^Lab/.test(b.ten[0])) { const h = khoa.sections.flatMap((s) => s.lessons).find((l) => l.slug === b.slug)?.content ?? ''; if (!/The output you must get|Check yourself/.test(h)) bao(b.slug, 'lab chưa có kết quả phải ra trong đề'); if (!/<th>Points<\/th>/.test(h)) bao(b.slug, 'lab thiếu thang điểm'); }
  if (b.lab && /lời giải/.test(b.lab.dat[1])) bao(b.slug, 'câu "đạt khi" bắt mở lời giải');
}
// khối nạp một tệp bị ẩn ⇒ bài phải nói cho người học biết tệp đó (cả hai thứ tiếng), không thì gõ theo là ModuleNotFoundError
for (const x of KHOI.filter((k) => !k.id.includes('codelab'))) {
  const bai = khoa.sections.flatMap((s) => s.lessons).find((l) => l.slug.startsWith(`py-${x.id.split('-').slice(0, 2).join('-')}-`));
  for (const t of (x.an ?? []).filter((t) => t.endsWith('.py') && !t.endsWith('__init__.py'))) for (const [i, h] of ['en', 'vi'].map((x) => tachPhan(bai.content, GIANG[bai.slug]).at(-1)[x]).entries()) if (!h.includes(`<code>${t}</code>`)) bao(x.id, `dùng tệp ẩn ${t} mà bản ${i ? 'VI' : 'EN'} không nhắc`);
}
console.log(`${KHOI.length} khối chạy · ${soan} bài đã soạn · ${cau} câu quiz · đúng là câu dài nhất ${dai} (${Math.round((100 * dai) / cau)}%) · vị trí ${vt} · ${links.size} liên kết`);
if (process.argv.includes('--link')) for (const [u, bai] of links) {
  if (/^https?:/.test(u)) { const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' }, redirect: 'follow' }).catch((e) => ({ status: e.message })); if (r.status !== 200) bao(bai, 'link', r.status, u); else if (u.includes('#')) { const t = await r.text(); if (!t.includes(`id="${decodeURIComponent(u.split('#')[1])}"`)) bao(bai, 'không thấy neo', u); } } else { const k = u.match(/^\/courses\/([^/?#]+)/)?.[1]; if (CHO_GOP[k] && !fs.existsSync(new URL(`../${k}.mjs`, thu))) { const b = u.match(/lessonSlug=([^&#]+)/)?.[1] || k; if (spawnSync('git', ['grep', '-q', b, CHO_GOP[k], '--', `:/content/courses/${k}*`], { cwd: thu.pathname }).status !== 0) bao(bai, `không thấy bài trên ${CHO_GOP[k]}`, u); continue; } if (!k || !fs.existsSync(new URL(`../${k}.mjs`, thu))) { bao(bai, 'link trong', u); continue; } const b = u.match(/lessonSlug=([^&#]+)/)?.[1]; if (b && !fs.readdirSync(thu.pathname.replace(/python\/$/, k), { recursive: true, withFileTypes: false }).concat('').some((f) => { const d = `${thu.pathname.replace(/python\/$/, k)}/${f}`; return /\.mjs$/.test(f) && fs.readFileSync(d, 'utf8').includes(b); })) bao(bai, 'không thấy bài', u); }
}
loi.forEach((x) => console.log('❌', x)); console.log(loi.length ? `❌ ${loi.length} lỗi` : '✅ sạch'); process.exit(loi.length ? 1 : 0);
