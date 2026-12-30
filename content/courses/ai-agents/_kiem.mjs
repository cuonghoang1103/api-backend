/**
 * ai-agents/_kiem.mjs: kiểm riêng cho khoá AI Agents, lấy từ rag-vector-search/_kiem.mjs.
 *     node content/courses/ai-agents/_kiem.mjs --py <python3.13+> [--link]
 * gạch chéo đơn trong template · EN còn chữ Việt (trừ chữ trong ngoặc kép và mã) · khối EN/VI lệch · gạch ngang dài · dấu sót
 * quiz: đáp án dài nhất, vị trí, trùng, gọi chữ cái · dòng mã quá 84 · tệp trùng tên thư viện chuẩn · lab phải có kết quả tự chấm · link
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GIANG } from './giang/index.mjs'; const KHOI_SLIDE = Object.values(GIANG);
const tachPhan = (h) => { h = h.slice(KHOI_SLIDE.find((g) => h.startsWith(g))?.length ?? 0); const [, en, vi] = h.match(/<div class="ml-en">([\s\S]*)<\/div>\n<div class="ml-vi">([\s\S]*)<\/div>/); return [{ ten: 'bài', en, vi }]; };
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
const khoa = (await import('../ai-agents.mjs')).default; const links = new Map(); const vt = [0, 0, 0, 0]; let cau = 0, dai = 0, soan = 0;
const chu = (h) => h.replace(/<pre>[\s\S]*?<\/pre>|<div class="(?:out|diagram)">[\s\S]*?<\/div>|<code>[\s\S]*?<\/code>/g, ' ` ').replace(/<[^>]+>/g, '\n').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
for (const s of khoa.sections) for (const l of s.lessons) {
  if (/This lesson is being written/.test(l.content)) continue; soan++;
  if (/^agt-0-[89]-/.test(l.slug)) continue;
  for (const { ten, en, vi } of tachPhan(l.content)) { const cho = ten === 'slide' ? `${l.slug} (slide)` : l.slug;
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
// ─── phần khoá không được lộ ra ngoài locked.csv (chỉ báo số lượng, không in câu nào) ───
{
  const zip = fileURLToPath(new URL('../../../frontend/public/tai-lieu/agents-ca-dem-v1.zip', thu));
  const doc = (ten) => { const x = spawnSync('unzip', ['-p', zip, `ca-dem/data/${ten}`], { encoding: 'utf8', maxBuffer: 1 << 26 }); if (x.status !== 0) { bao('không đọc được', ten); return ''; } return x.stdout; };
  const chuan = (s) => s.normalize('NFC').toLowerCase().replace(/\s+/g, ' ');
  const cot = (tep) => doc(tep).trim().split('\n').map((d) => chuan(JSON.parse(d).text)).filter((x) => x.length > 12);
  const tap = new Set(cot('tasks.jsonl')); const khoaCau = cot('locked.jsonl').filter((x) => !tap.has(x));
  if (khoaCau.length < 20) bao('phần khoá', 'chỉ đọc được', khoaCau.length, 'việc, phép kiểm này không đáng tin');
  const noi = { ...Object.fromEntries(['_du-lieu/scripts.json', '_ket-qua.json', '_KE-HOACH.md', '../ai-agents.mjs', ...fs.readdirSync(thu).filter((x) => /^s\d\d.*\.mjs$/.test(x))].map((f) => [f, fs.readFileSync(new URL(f, thu), 'utf8')])) };
  for (const [f, nd] of Object.entries(noi)) { const s = chuan(nd); const n = khoaCau.filter((c) => s.includes(c)).length; if (n) bao('phần khoá bị lộ', f, `${n} câu`); }
}
// ─── ngăn kéo của dự án thư viện (Chương 10) không được lộ trong bài ───
{
  const g = (t) => fs.readFileSync(new URL(`_du-lieu/thu-vien/goi/data/${t}.jsonl`, thu), 'utf8').trim().split('\n').map((d) => JSON.parse(d).text.toLowerCase());
  const nd = [...fs.readdirSync(thu).filter((x) => /^s\d\d.*\.mjs$/.test(x)), '_ket-qua.json'].map((f) => fs.readFileSync(new URL(f, thu), 'utf8')).join('\n').toLowerCase();
  if (g('drawer').length !== 8 || g('jobs').length !== 16) bao('dự án thư viện', 'sai số việc');
  const n = g('drawer').filter((c) => nd.includes(c)).length; if (n) bao('ngăn kéo thư viện bị lộ', n);
}
// ─── khối mã + phần thực hành ───
const { KHOI, KHOI_MA, BAI } = await import('./_chung.mjs');
const PY = process.argv.includes('--py') ? process.argv[process.argv.indexOf('--py') + 1] : 'python3';
const r = spawnSync(PY, ['-I', fileURLToPath(new URL('_kiem.py', thu))], { input: JSON.stringify({ khoi: KHOI, ma: KHOI_MA }), encoding: 'utf8' });
if (r.status !== 0) bao('không chạy được _kiem.py', String(r.stderr).slice(-300)); else JSON.parse(r.stdout).loi.forEach((x) => bao(x));
/** Thực hành không có kết quả in ra để so (tự chấm bằng mắt ngay trên máy). */
const TU_XEM = new Set(['agt-2-6-lab', 'agt-7-6-lab', 'agt-8-5-lab', 'agt-4-6-lab', 'agt-5-5-lab', 'agt-9-5-lab']);
for (const b of BAI) {
  if (b.lab && !b.lab.giai?.some((x) => x.thu) && !TU_XEM.has(b.slug)) bao(b.slug, 'thực hành chưa có dữ liệu và kết quả để tự chấm');
  if (/^Lab/.test(b.ten[0])) { const h = khoa.sections.flatMap((s) => s.lessons).find((l) => l.slug === b.slug)?.content ?? ''; if (!/The output you must get|Check yourself/.test(h)) bao(b.slug, 'lab chưa có kết quả phải ra trong đề'); if (!/<th>Points<\/th>/.test(h)) bao(b.slug, 'lab thiếu thang điểm'); }
  if (b.lab && /lời giải/.test(b.lab.dat[1])) bao(b.slug, 'câu "đạt khi" bắt mở lời giải');
}
// khối nạp một tệp bị ẩn ⇒ bài phải nói cho người học biết tệp đó (cả hai thứ tiếng), không thì gõ theo là ModuleNotFoundError
for (const x of KHOI.filter((k) => !k.id.includes('codelab'))) {
  const bai = khoa.sections.flatMap((s) => s.lessons).find((l) => l.slug.startsWith(`agt-${x.id.split('-').slice(0, 2).join('-')}-`));
  for (const t of (x.an ?? []).filter((t) => t.endsWith('.py') && !t.endsWith('__init__.py'))) for (const [i, h] of ['en', 'vi'].map((x) => tachPhan(bai.content).at(-1)[x]).entries()) if (!h.includes(`<code>${t}</code>`)) bao(x.id, `dùng tệp ẩn ${t} mà bản ${i ? 'VI' : 'EN'} không nhắc`);
}
// ─── "Bài 3.2", "Lessons 7.4 and 10.3", cột "Bài": phải là bài có thật, và không phải bài kiểm tra (người soát, 24/12/2026: 12.4 dẫn 1.6 và 3.7) ───
{
  const loai = new Map(khoa.sections.flatMap((s) => s.lessons).map((l) => [l.slug.match(/^agt-(\d+)-(\d+)-/)?.slice(1).join('.'), l.type]));
  const N = '\\d+\\.\\d+'; const cum = new RegExp(`(?<![\\wÀ-ỹ])(?:Bài|bài|Lessons?|Lab)\\s+(${N}(?:(?:, | và | and | tới | to |; )${N})*)`, 'g');
  for (const s of khoa.sections) for (const l of s.lessons) {
    const chuBai = [l.content, l.description, ...(l.quiz?.questions ?? []).flatMap((q) => [q.question, ...q.options, q.explanation])].join('\n').replace(/<pre>[\s\S]*?<\/pre>/g, ' ').replace(/<\/?(?:strong|code)>/g, '');
    const dan = [...chuBai.matchAll(cum)].filter((m) => !/(Python|Docker|MLOps[^.]{0,12}|LLMOps|PostgreSQL|FDE|Linux|Engineer|Search|Agents|Modeling)[^.]{0,25}$/.test(chuBai.slice(Math.max(0, m.index - 45), m.index))).map((m) => m[1]);
    for (const b of chuBai.matchAll(/<table>[\s\S]*?<\/table>/g)) if (/<th>(Bài|Lesson|Chỗ|Where)[^<]*<\/th><\/tr>/.test(b[0])) dan.push(...[...b[0].matchAll(new RegExp(`<td>(${N}(?:, ${N})*)</td>`, 'g'))].map((m) => m[1]));
    for (const so of new Set(dan.flatMap((d) => d.match(/\d+\.\d+/g)))) if (!loai.has(so)) bao(l.slug, 'dẫn tới bài không có', so); else if (loai.get(so) === 'QUIZ' && !/\bquiz\b|kiểm tra/i.test(chuBai.match(new RegExp(`.{0,60}${so.replace('.', '\\.')}`))?.[0] ?? '')) bao(l.slug, 'dẫn tới bài kiểm tra', so);
  }
}
// không có khối nào trong khoá này được chết giữa chừng mà người soạn không hay
for (const [id, v] of Object.entries(JSON.parse(fs.readFileSync(new URL('_ket-qua.json', thu), 'utf8')))) if (v.ra?.some((x) => /Traceback \(most recent call last\)/.test(x))) bao(id, 'chương trình dừng vì lỗi (Traceback)');
// An toàn cho người học: mã mẫu không đọc, ghi, xoá tệp thật và không gọi ra mạng ngoài. (_chay.py còn đặt tệp mồi .env và ~/.ssh rồi kiểm lại sau mỗi khối.)
const CAM = [[/(?<!fake)(?<!['"]\*)\.env\b(?!\w)/, 'đụng tới .env thật'], [/Path\.home|expanduser|\.ssh|["']~\//, 'đụng tới thư mục nhà'], [/rmtree\(|os\.remove\(|shell=True/, 'xoá tệp hoặc mở shell'], [/https?:\/\/(?!127\.0\.0\.1|203\.0\.113\.|localhost|[\w.-]*\.example\b|\{)/, 'gọi địa chỉ ngoài']];
for (const { id, tep } of KHOI) for (const [ten, ma] of Object.entries(tep)) for (const [mau, loi] of CAM) { const m = String(ma).match(mau); if (m) bao(id, ten, loi, m[0]); }
const { THIEU } = await import('./_chung.mjs');
if (THIEU.length) console.log(`⚠ ${THIEU.length} chỗ chưa có câu trả lời thật (chưa gộp lên web được): ${THIEU.map((x) => x.id).join(', ')}`);
console.log(`${KHOI.length} khối chạy · ${soan} bài đã soạn · ${cau} câu quiz · đúng là câu dài nhất ${dai} (${Math.round((100 * dai) / cau)}%) · vị trí ${vt} · ${links.size} liên kết`);
if (process.argv.includes('--link')) for (const [u, bai] of links) {
  if (/^#/.test(u)) continue;   // neo trong mã ví dụ của bài 7.3
  if (/^https?:/.test(u)) { const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' }, redirect: 'follow' }).catch((e) => ({ status: e.message })); if (r.status !== 200) bao(bai, 'link', r.status, u); else if (u.includes('#') && !/\.pdf#page=/.test(u)) { const t = await r.text(); if (!t.includes(`id="${decodeURIComponent(u.split('#')[1])}"`)) bao(bai, 'không thấy neo', u); } } else if (u.startsWith('/tai-lieu/')) { if (!fs.existsSync(new URL('../../../frontend/public' + u, thu))) bao(bai, 'link tệp', u); } else { const k = u.match(/^\/courses\/([^/?#]+)/)?.[1]; if (CHO_GOP[k] && !fs.existsSync(new URL(`../${k}.mjs`, thu))) { const b = u.match(/lessonSlug=([^&#]+)/)?.[1] || k; if (spawnSync('git', ['grep', '-q', b, CHO_GOP[k], '--', `:/content/courses/${k}*`], { cwd: thu.pathname }).status !== 0) bao(bai, `không thấy bài trên ${CHO_GOP[k]}`, u); continue; } if (!k || !fs.existsSync(new URL(`../${k}.mjs`, thu))) { bao(bai, 'link trong', u); continue; } const b = u.match(/lessonSlug=([^&#]+)/)?.[1]; if (b && !fs.readdirSync(thu.pathname.replace(/python\/$/, k), { recursive: true, withFileTypes: false }).concat('').some((f) => { const d = `${thu.pathname.replace(/python\/$/, k)}/${f}`; return /\.mjs$/.test(f) && fs.readFileSync(d, 'utf8').includes(b); })) bao(bai, 'không thấy bài', u); }
}
// không để thông tin riêng của người đo (email, thư mục nhà, tên máy, mã phiên) lọt vào khoá, bộ luyện hay gói tải về
{ const goc = fileURLToPath(new URL('../../../', thu)); const z = fs.readdirSync(goc + 'frontend/public/tai-lieu').filter((f) => /^agents-.*zip$/.test(f)).map((f) => `frontend/public/tai-lieu/${f}`);
  const r = spawnSync(PY, [fileURLToPath(new URL('_du-lieu/do-that/quet.py', thu)), 'content/courses/ai-agents', 'content/courses/ai-agents.mjs', 'content/codelab/agents-practice', ...z], { cwd: goc, encoding: 'utf8' });
  if (r.status !== 0) bao('quét thông tin riêng', (r.stdout + r.stderr).trim().split('\n').slice(0, 6).join(' | ')); }
// ─── mọi con số lấy từ số đo được đếm lại bằng mã riêng; mọi câu "a trên b" phải trỏ tới một phép đếm (_so.py) ───
{
  const KQ = JSON.parse(fs.readFileSync(new URL('_ket-qua.json', thu), 'utf8'));
  const chu = (h) => h.replace(/<pre[\s\S]*?<\/pre>|<div class="(?:out|diagram)">[\s\S]*?<\/div>/g, ' ').replace(/<\/?(?:strong|em|code|a|span)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
  const bai = khoa.sections.flatMap((s) => s.lessons).filter((l) => BAI.some((b) => b.slug === l.slug) || l.quiz).map((l) => { const t = tachPhan(l.content ?? '').at(-1); const q = (n) => (l.quiz?.questions ?? []).flatMap((c) => [c.question, ...c.options, c.explanation]).map((x) => String(x).split(/\s*\|\|\|\s*|\n+/)[n] ?? x).join(' · '); const h = (n) => String((n ? t?.vi : t?.en) ?? ''); const MAY = /<pre[\s\S]*?<\/pre>|<div class="(?:out|diagram)">[\s\S]*?<\/div>|<code>[\s\S]*?<\/code>/g; const may = [...h(0).matchAll(MAY), ...h(1).matchAll(MAY)].map((m) => m[0].replace(/<[^>]+>/g, ' ')).join(' ');
      const van = (n) => h(n).replace(/<a class="link-card[\s\S]*?<\/a>|<p class="muted">[\s\S]*?<\/p>|<h[23][^>]*>[\s\S]*?<\/h[23]>|<span class="eyebrow">[\s\S]*?<\/span>/g, ' ').replace(/<table>(?:(?!<\/table>)[\s\S])*?<th>(?:Points|Điểm)<\/th>[\s\S]*?<\/table>/g, ' ').replace(MAY, ' ').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ');
      return { quiz: !!l.quiz, may, vanen: van(0), vanvi: van(1), so: l.slug.match(/^agt-(\d+)-(\d+)-/)?.slice(1).join('.'), en: chu(`${t?.en ?? ''} ${q(0)}`), vi: chu(`${t?.vi ?? ''} ${q(1)}`) }; }).filter((b) => b.so);
  const zip = fileURLToPath(new URL('../../../frontend/public/tai-lieu/agents-ca-dem-v1.zip', thu));
  const r = spawnSync(PY, [fileURLToPath(new URL('_so.py', thu)), zip], { input: JSON.stringify({ khoi: Object.fromEntries(Object.entries(KQ).map(([id, v]) => [id, v.ra[0]])), doSo: KHOI.filter((k) => k.tep['recorded.py']).map((k) => k.id), baiSo: [...new Set(KHOI.filter((k) => k.tep['recorded.py']).map((k) => k.id.split('-').slice(0, 2).join('.')))], bai }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) (r.stdout + r.stderr).trim().split('\n').forEach((x) => bao('đếm lại số', x.replace(/^❌ /, '')));
}
// ─── chủ máy cần hình để hiểu: mỗi chương dạy (0 tới 9, 11) có ít nhất hai sơ đồ ───
{ const d = {}; for (const l of khoa.sections.flatMap((s) => s.lessons)) { const c = l.slug.match(/^agt-(\d+)-/)?.[1]; if (c) d[c] = (d[c] ?? 0) + ((l.content ?? '').match(/<div class="(?:diagram|lz-flow|lz-stack)">/g) ?? []).length / 2; }
  // khung điện thoại (390 px) chứa được 40 cột; sơ đồ cũ còn rộng hơn thì nằm trong danh sách chờ này, sửa xong thì xoá khỏi đây
  const RONG = new Set(['agt-0-1', 'agt-0-3', 'agt-1-2', 'agt-1-4', 'agt-3-1', 'agt-3-7', 'agt-6-2', 'agt-6-6', 'agt-7-4', 'agt-11-3', 'agt-12-1']); const con = new Set();
  for (const l of khoa.sections.flatMap((s) => s.lessons)) for (const m of (l.content ?? '').matchAll(/<div class="diagram">([\s\S]*?)<\/div>/g)) { const w = Math.max(...m[1].replace(/&\w+;/g, '_').split('\n').map((d) => [...d.trimEnd()].length)); const k = l.slug.split('-').slice(0, 3).join('-'); if (w > 40) { if (RONG.has(k)) con.add(k); else bao(l.slug, `sơ đồ rộng ${w} cột, điện thoại chỉ chứa 40`); } }
  for (const k of RONG) if (!con.has(k)) bao(k, 'sơ đồ đã vừa điện thoại, xoá khỏi danh sách RONG');
  for (const c of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11]) if ((d[c] ?? 0) < 2) bao(`Chương ${c}`, `chỉ có ${d[c] ?? 0} sơ đồ, cần ít nhất hai`); }
loi.forEach((x) => console.log('❌', x)); console.log(loi.length ? `❌ ${loi.length} lỗi` : '✅ sạch'); process.exit(loi.length ? 1 : 0);
