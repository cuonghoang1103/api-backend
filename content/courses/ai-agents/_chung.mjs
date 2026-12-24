/**
 * ai-agents/_chung.mjs: bộ dựng bài cho khoá AI Agents (24/12/2026), lấy từ rag-vector-search/_chung.mjs. Tệp "_" ⇒ bộ nạp khoá bỏ qua.
 *
 * KHÔNG CÓ OUTPUT VIẾT TAY: khối `chay` / `repl` / `vet` do `_chay.py` chạy thật rồi ghi vào `_ket-qua.json` (kèm băm mã nguồn).
 * Đổi mã mà chưa chạy lại ⇒ nạp khoá ném lỗi. Chạy lại: xem _KE-HOACH.md.
 *  - mỗi khối chạy trong thư mục dự án `ca-dem` có sẵn `data/` và `pyproject.toml` như máy người học;
 *  - `co: ['world.py']` = các tệp của bài trước mà khối này dùng (lấy từ _ma.mjs); bài tự ghi một dòng nhắc tệp nào ở bài nào;
 *  - `lay(id, /mẫu (nhóm)/)` lấy một con số từ kết quả đã chạy để chữ trong bài không gõ số tay.
 *
 * Chữ viết theo cặp [EN, VI], markdown tối giản: `mã`, **đậm**, [chữ](url). Trong mã, chú thích hai thứ tiếng viết ⟦EN|||VI⟧.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import MA from './_ma.mjs';

const TEP = new URL('./_ket-qua.json', import.meta.url);
const KQ = fs.existsSync(TEP) ? JSON.parse(fs.readFileSync(TEP, 'utf8')) : {};
export const GHI = process.env.PY_CHAY === '1';
/** Các việc cần chạy, gom lúc nạp với PY_CHAY=1. */
export const VIEC = [];

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Thay `mã` bằng chỗ giữ trước, để **đậm** và [chữ](url) ôm được cả đoạn mã bên trong. */
export const md = (s) => {
  const ma = [];
  return esc(String(s).replace(/`([^`]+)`/g, (_, x) => `\u0001${ma.push(`<code>${esc(x)}</code>`) - 1}\u0002`))
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => (/^https?:/.test(u) ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : `<a href="${u}">${t}</a>`))
    .replace(/\u0001(\d+)\u0002/g, (_, i) => ma[i]);
};
const L = (p, n) => (Array.isArray(p) ? p[n] : p);
const chon = (src, n) => String(src).replace(/⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧/g, (_, en, vi) => (n ? vi : en));
const gon = (s) => String(s).replace(/^\n/, '').replace(/\s+$/, '') + '\n';

// ─── khối chữ ───────────────────────────────────────────────────────────────
const k = (f) => ({ ve: f });
export const h = (en, vi) => k((n) => `<h3>${md(n ? vi : en)}</h3>`);
export const p = (en, vi) => k((n) => (n ? vi : en).split('\n').map((x) => `<p>${md(x)}</p>`).join('\n'));
export const ul = (...ds) => k((n) => `<ul>\n${ds.map((d) => `<li>${md(L(d, n))}</li>`).join('\n')}\n</ul>`);
export const ol = (...ds) => k((n) => `<ol>\n${ds.map((d) => `<li>${md(L(d, n))}</li>`).join('\n')}\n</ol>`);
export const bang = (dau, ...hang) => k((n) => `<table>\n<thead><tr>${dau.map((c) => `<th>${md(L(c, n))}</th>`).join('')}</tr></thead>\n<tbody>\n${hang.map((r) => `<tr>${r.map((c) => `<td>${md(L(c, n))}</td>`).join('')}</tr>`).join('\n')}\n</tbody>\n</table>`);
/** JS | Python | để ý gì */
export const js = (...hang) => bang(['JavaScript', 'Python', ['Watch out', 'Để ý']], ...hang);
export const bay = (ten, en, vi) => k((n) => `<div class="pitfall co-tieu-de"><p><strong>${n ? 'Bẫy' : 'Trap'} — ${md(L(ten, n))}.</strong> ${md(n ? vi : en)}</p></div>`);
export const kexau = (en, vi) => k((n) => `<h3>${n ? '🔐 Góc kẻ xấu, và cách phòng' : '🔐 The attacker’s view, and the defence'}</h3>\n<div class="callout warn">${(n ? vi : en).split('\n').map((x) => `<p>${md(x)}</p>`).join('')}</div>`);
export const o = (en, vi, loai = '') => k((n) => `<div class="callout${loai ? ` ${loai}` : ''}">${(n ? vi : en).split('\n').map((x) => `<p>${md(x)}</p>`).join('')}</div>`);
/** sơ đồ bước: [[nhãn, tiêu đề, mô tả]…], mỗi phần tử là chuỗi hoặc cặp */
export const dong = (...b) => k((n) => `<div class="lz-flow">\n${b.map(([a, t, d]) => `  <div class="lz-step"><div class="lz-k">${md(L(a, n))}</div><div class="lz-t">${md(L(t, n))}</div><div class="lz-d">${md(L(d, n))}</div></div>`).join('\n')}\n</div>`);
export const tang = (...b) => k((n) => `<div class="lz-stack">\n${b.map(([t, d]) => `  <div class="lz-layer"><span class="lz-lname">${md(L(t, n))}</span><span class="lz-lnote">${md(L(d, n))}</span></div>`).join('\n')}\n</div>`);
export const KHOI_MA = [];
export const hinh = (en, vi) => (KHOI_MA.push(['hinh', en], ['hinh', vi ?? en]), k((n) => `<div class="diagram">${esc(gon(n ? (vi ?? en) : en).trimEnd())}</div>`));
export const ma = (lang, src, ten) => (KHOI_MA.push([lang, src]), k((n) => `${ten ? `<p><code>${esc(ten)}</code></p>\n` : ''}<pre><code class="language-${lang}">${esc(gon(chon(src, n)).trimEnd())}</code></pre>`));

// ─── khối chạy thật ─────────────────────────────────────────────────────────
const bam = (x) => crypto.createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0, 14);
function ketQua(loai, id, spec) {
  const viec = [0, 1].map((n) => JSON.parse(JSON.stringify(spec), (_, v) => (typeof v === 'string' ? chon(v, n) : v)));
  const b = bam([loai, viec]);
  if (GHI) { if (VIEC.some((v) => v.id === id)) throw new Error(`trùng id khối chạy: ${id}`); VIEC.push({ id, loai, bam: b, viec }); }
  const co = KQ[id];
  if (!co || co.bam !== b) { if (!GHI) throw new Error(`agents ${id}: output chưa có hoặc đã cũ, chạy node content/courses/ai-agents/_chay.mjs`); return ['', '']; }
  return co.ra;
}
/** Một mẩu (nhóm 1) của kết quả khối `id`; không khớp là lỗi. */
export const lay = (id, mau, n = 0) => { const m = KQ[id]?.ra?.[n]?.match(mau); if (!m) { if (GHI) return '…'; throw new Error(`agents ${id}: không thấy ${mau}`); } return m[1]; };
const LANG = { py: 'python', js: 'javascript', mjs: 'javascript', json: 'json', toml: 'toml', csv: 'plaintext', txt: 'plaintext', sh: 'bash', ini: 'ini', md: 'markdown', sql: 'sql', ts: 'typescript' };
const tepHtml = (ten, src, n) => `<p><code>${esc(ten)}</code></p>\n<pre><code class="language-${LANG[ten.split('.').pop()] ?? 'plaintext'}">${esc(gon(chon(src, n)).trimEnd())}</code></pre>`;
/**
 * Chạy tệp thật. { id, tep: { 'a.py': '…' }, lenh: 'python3 a.py' | […], go: 'dòng gõ vào\n', an: ['tệp không hiện mã'], cat: số dòng output tối đa }
 * `go` ⇒ chạy trong pty, chữ gõ hiện trong output như ngoài đời. Lệnh kết thúc bằng ` ⟨2⟩` ⇒ chỉ hiện 2 dòng cuối, trước đó là "…".
 * `truoc: ['uv run …']` ⇒ lệnh chạy trước mà không hiện; hỏng thì khối hỏng.
 * `phat: true` ⇒ máy phát lại (playback.py) chạy nền ở cổng 8750 suốt khối. `nen: { lenh, cong }` ⇒ chương trình nền khác.
 * `motLan: true` ⇒ khối ĐO GIỜ: chỉ chạy một lần, bản EN và VI dùng chung một bộ số.
 * `may: 'linux-nha'` ⇒ chạy ở máy đó qua ssh (chỉ thư viện chuẩn), dùng cho bài cần Docker.
 * `win` = lệnh tương ứng trên Windows, bắt buộc khi lệnh không chỉ là `python3 …` (0.2 dặn: Windows gõ `python`).
 * Lời giải của phần thực hành: dòng `#---` tách định nghĩa với phần thử; phần thử + kết quả hiện ngay trong đề (xem bai()).
 */
export const KHOI = [];
/** Dấu vân tay của một gói dự án riêng (`_du-lieu/<bo>/goi` + `khung`): gói đổi thì khối phải chạy lại. */
const BAM_BO = {};
const bamBo = (bo) => (BAM_BO[bo] ??= crypto.createHash('sha256').update(['goi', 'goi/data', 'khung'].flatMap((d) => { const g = new URL(`./_du-lieu/${bo}/${d}/`, import.meta.url); return fs.readdirSync(g, { withFileTypes: true }).filter((x) => x.isFile()).map((x) => x.name).sort().map((x) => x + fs.readFileSync(new URL(x, g), 'utf8')); }).join('\0')).digest('hex').slice(0, 16));
/** Khối đọc số đo thật thì phải chạy lại khi tệp số đo đổi. */
const DO_THAT = new URL('./_du-lieu/do-that/', import.meta.url);
const BAM_DO = crypto.createHash('sha256').update(fs.readdirSync(DO_THAT).filter((x) => x.endsWith('.jsonl')).sort().map((x) => x + fs.readFileSync(new URL(x, DO_THAT), 'utf8')).join('')).digest('hex').slice(0, 16);
export function chay({ id, tep = {}, co = [], truoc, lenh, go, an = [], chiMa = false, win, phat, nen, motLan, may, bo }) {
  const tach = (b) => gon(b).split('#---\n');
  if (phat && !co.includes('playback.py')) co = [...co, 'playback.py'];
  const cu = Object.fromEntries(co.map((t) => { if (!MA[t]) throw new Error(`${id}: _ma.mjs chưa có ${t}`); return [t, gon(MA[t].ma)]; }));
  const xua = co.filter((t) => MA[t].bai !== id.split('-').slice(0, 2).join('.'));
  const san = xua.filter((t) => MA[t].san); const goLai = xua.filter((t) => !MA[t].san);
  const nhac = (n) => (san.length ? `\n<p class="muted">${n ? 'Có sẵn trong thư mục dự án (Bài 0.3)' : 'From the project folder (Lesson 0.3)'}: ${san.map((t) => `<code>${esc(t)}</code>`).join(', ')}.</p>` : '') + (goLai.length ? `\n<p class="muted">${n ? 'Dùng lại từ bài trước' : 'Files from earlier lessons'}: ${goLai.map((t) => `<code>${esc(t)}</code> (${MA[t].bai})`).join(', ')}.</p>` : '');
  const spec = { tep: { ...cu, ...Object.fromEntries(Object.entries(tep).map(([a, b]) => [a, tach(b).join('')])) }, lenh: [lenh].flat(), ...(truoc ? { truoc } : {}), ...(go !== undefined ? { go } : {}), ...(phat ? { nen: { lenh: 'python playback.py', cong: 8750 } } : nen ? { nen } : {}), ...(motLan ? { motLan } : {}), ...(may ? { may } : {}), ...(bo ? { bo: [bo, bamBo(bo)] } : {}), ...(co.includes('recorded.py') ? { soDo: BAM_DO } : {}) };
  const ra = ketQua('chay', id, spec);
  KHOI.push({ id, tep: spec.tep, lenh: spec.lenh, truoc, win, an, san: co.filter((t) => MA[t].san), go, nen: spec.nen, motLan, may, bo, ra });
  const kq = (n) => `<div class="out">${esc(ra[n]).trimEnd()}</div>${win ? ([win].flat().length > 3 ? `\n<p>Windows:</p>\n<pre><code class="language-powershell">${[win].flat().map(esc).join('\n')}</code></pre>` : `\n<p>Windows: ${[win].flat().map((x) => `<code>${esc(x)}</code>`).join(n ? ' rồi ' : ' then ')}</p>`) : ''}`;
  return {
    ve: (n) => {
      const t = Object.entries(tep).filter(([a]) => !an.includes(a)).map(([a, b]) => tepHtml(a, tach(b).join(''), n)).join('\n');
      return `${t}${t ? '\n' : ''}${chiMa ? '' : kq(n)}${nhac(n)}`;
    },
    thu: (n) => `${Object.entries(tep).filter(([, b]) => /^#---$/m.test(b)).map(([, b]) => `<pre><code class="language-python">${esc(chon(tach(b)[1], n).trim())}</code></pre>\n`).join('')}${kq(n)}${nhac(n)}`,
  };
}
/** Đề lab: kết quả phải ra, đóng sẵn để người học tự chạy trước. */
export const phaiRa = (x) => k((n) => `<details><summary>${n ? 'Kết quả phải ra (mở sau khi chương trình của bạn đã chạy)' : 'The output you must get (open it when your program runs)'}</summary>\n${x.thu(n)}\n</details>`);
/** Phiên REPL: các dòng gõ sau >>>. */
export function repl(id, ...dongGo) {
  const ra = ketQua('repl', id, { dong: dongGo });
  return k((n) => `<div class="out">${esc(ra[n]).trimEnd()}</div>`);
}
/** Vết chạy từng dòng (mô phỏng TÍNH bằng sys.settrace): bảng bước · dòng mã · biến sau bước. Đối tượng thay đổi được mang số #1, #2… */
export function vet(id, src, { bien } = {}) {
  const ra = ketQua('vet', id, { src: gon(src), ...(bien ? { bien } : {}) });
  return k((n) => {
    const b = ra[n] ? JSON.parse(ra[n]) : { buoc: [], out: '' };
    const dau = n ? ['Bước', 'Dòng vừa chạy', 'Các tên lúc này', 'In ra'] : ['Step', 'Line just run', 'Names now', 'Printed'];
    return `<pre><code class="language-python">${esc(gon(chon(src, n)).trimEnd())}</code></pre>\n<table>\n<thead><tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr></thead>\n<tbody>\n${b.buoc.map((s, i) => `<tr><td>${i + 1}</td><td><code>${esc(s.ma)}</code></td><td>${Object.entries(s.bien).map(([a, v]) => `<code>${esc(a)} → ${esc(v)}</code>`).join('<br>') || '·'}</td><td>${s.out ? `<code>${esc(s.out)}</code>` : ''}</td></tr>`).join('\n')}\n</tbody>\n</table>\n<p><em>${n ? 'Bảng này do Python tính ra khi chạy từng dòng, không vẽ tay. #1, #2… là số của từng đối tượng trong bộ nhớ.' : 'Python computed this table while running line by line; it is not drawn by hand. #1, #2… number the objects in memory.'}</em></p>`;
  });
}
/** Chỗ cần câu trả lời thật của mô hình mà CHƯA ghi được (chờ duyệt tiền cổng). Hiện rõ trong bài; _kiem.mjs đếm và liệt kê, bài còn khối này thì chưa được gộp. */
export const THIEU = [];
export const thieu = (id, en, vi) => (THIEU.push({ id, vi }), k((n) => `<div class="callout warn"><p><strong>${n ? 'CHƯA CÓ SỐ THẬT.' : 'NO REAL NUMBERS YET.'}</strong> ${md(n ? vi : en)}</p></div>`));
/** Lượt chạy THẬT đã ghi (_du-lieu/do-that/traces.jsonl, xem _KE-HOACH.md): không phải kịch bản, không nằm trong máy phát lại. `cat` = số chữ tối đa của mỗi kết quả tool. */
const VET = fs.readFileSync(new URL('./_du-lieu/do-that/traces.jsonl', import.meta.url), 'utf8').trim().split('\n').map((x) => JSON.parse(x));
export const DA_GHI = new Set();
const NGUON_THAT = (x, n) => (n ? `Lượt chạy thật, ghi ngày ${x.date.split('-').reverse().join('/')}: ${x.model.replace(/^./, (c) => c.toUpperCase())}, chạy trong ${x.recorded_with} (kèm vài dòng lời dặn nền của công cụ đó), tool nối qua MCP. Chữ của mô hình giữ nguyên; kết quả dài của tool bị cắt ở dấu “…”.` : `A real run, recorded on ${x.date}: ${x.model.replace(/^./, (c) => c.toUpperCase())}, run inside ${x.recorded_with} (with a few lines of that program’s own instructions), tools over MCP. The words of the model are unchanged; long results of tools are cut at “…”.`);
export const that = ({ jobs = 'tasks', version = 'as in the course', task, model, round = 1, cat = 150, tu, den }) => {
  const x = VET.find((v) => v.jobs === jobs && v.version === version && v.task === task && v.model.startsWith(model) && v.round === round); if (!x) throw new Error(`không có lượt ghi ${jobs}/${version}/${task}/${model}/${round}: thêm vào chon.txt rồi chạy gom.py`);
  DA_GHI.add(x); const buoc = x.steps.slice(tu ?? 0, den);
  const dong = [`${x.model}, job ${x.task}: ${x.job}`, ...(tu ? ['…'] : []), ...buoc.flatMap((s) => (s.tool ? [`  ${s.tool} ${JSON.stringify(s.arguments)}`, `     -> ${s.result.length > cat ? `${s.result.slice(0, cat)}…` : s.result}`] : [`  ${s.words.replace(/\n+/g, '\n  ')}`])), ...(den ? ['…'] : []), `marked: database ${x.database ? 'good' : 'WRONG'}, report ${x.report ? 'good' : 'WRONG'}`];
  return k((n) => `<div class="out">${esc(dong.join('\n'))}</div>\n<p class="muted">${esc(NGUON_THAT(x, n))}</p>`);
};
/** Lời giải đóng sẵn. */
export const giai = (...khoi) => k((n) => `<details><summary>${n ? 'Lời giải (chạy thật)' : 'Solution (really run)'}</summary>\n${khoi.flat().map((x) => x.ve(n)).join('\n')}\n</details>`);

// ─── khung bài ──────────────────────────────────────────────────────────────
const kv = (ds, n) => `<div class="kv-grid">\n${ds.map(([t, en, vi, tv]) => `  <div class="kv"><span class="k">${md(n && tv ? `${t} (${tv})` : t)}</span><span class="v">${md(n ? vi : en)}</span></div>`).join('\n')}\n</div>`;
const the = (ico, t, s, url, n) => (/^https?:/.test(url)
  ? `<a class="link-card" href="${url}" target="_blank" rel="noopener">\n  <span class="lc-ico">${ico}</span>\n  <span class="lc-body"><span class="lc-title">${md(L(t, n))}</span><span class="lc-sub">${md(L(s, n))}</span></span>\n</a>`
  : `<a class="link-card lien-ket-cheo" href="${url}">\n  <span class="lc-ico">🔗</span>\n  <span class="lc-body"><span class="lc-title">${md(L(t, n))}</span><span class="lc-sub">${md(L(s, n))}</span></span>\n</a>`);

/**
 * bai({ so, slug, ten:[EN,VI], h2:[EN,VI], moTa (VI), lead:[EN,VI], khoi:[…], lab:{ phut, viec:[[en,vi]…], dat:[en,vi], giai:[…khối] },
 *       tu:[[thuật ngữ, en, vi, nghĩa Việt?]…], chot:[[en,vi]…], nguon:[[tên, mô tả(cặp), url]…] })
 */
export const BAI = [];
export function bai(b) {
  BAI.push(b);
  const [ch] = String(b.so).split('.');
  const mot = (n) => [
    `<span class="eyebrow">${ch === '0' ? (n ? 'Mục 0' : 'Section 0') : (n ? `Chương ${ch}` : `Chapter ${ch}`)} · ${n ? 'Bài' : 'Lesson'} ${b.so}</span>`,
    `<h2>${md(b.h2[n])}</h2>`,
    `<p class="lead">${md(b.lead[n])}</p>`,
    ...b.khoi.map((x) => x.ve(n)),
    ...(b.lab ? [`<h3>🧪 ${n ? `Thực hành (${b.lab.phut} phút)` : `Practice (${b.lab.phut} min)`}</h3>`,
      `<div class="callout ok">\n<ol>\n${b.lab.viec.map((v) => `<li>${md(v[n])}</li>`).join('\n')}\n</ol>\n<p><strong>${n ? 'Đạt khi:' : 'Done when:'}</strong> ${md(b.lab.dat[n])}</p>\n</div>`,
      ...(b.lab.giai?.some((x) => x.thu) ? [`<h4>${n ? 'Tự chấm bằng dữ liệu này' : 'Check yourself with this'}</h4>`, ...b.lab.giai.filter((x) => x.thu).map((x) => x.thu(n))] : []),
      ...(b.lab.giai ? [giai(...b.lab.giai).ve(n)] : [])] : []),
    ...(b.tu ? [`<h3>🗂 ${n ? 'Thuật ngữ trong bài' : 'Key terms'}</h3>`, kv(b.tu, n)] : []),
    ...(b.chot ? [`<h3>📌 ${n ? 'Tóm tắt' : 'Summary'}</h3>`, `<ul>\n${b.chot.map((x) => `<li>${md(x[n])}</li>`).join('\n')}\n</ul>`] : []),
    ...(b.nguon ?? []).map(([t, s, u]) => the('📄', t, s, u, n)),
    ...(b.lien ?? []).map(([t, s, u]) => the('🔗', t, s, u, n)),   // kiến thức nền đã có ở khoá khác: nhắc ngắn + link, không dạy lại
  ].join('\n');
  return { title: `${b.so} — ${b.ten[0]}|||${b.so} — ${b.ten[1]}`, slug: b.slug, type: 'LESSON', isFreePreview: true, description: b.moTa, content: `\n<div class="ml-en">\n${mot(0)}\n</div>\n<div class="ml-vi">\n${mot(1)}\n</div>\n` };
}
/** Quiz: cau = [[đề(cặp), [phương án (chuỗi|cặp)…] — ĐÚNG đứng đầu, giải thích(cặp)]…]; vị trí đáp án rải theo thứ tự `vt`. */
export function quiz({ so, slug, ten, moTa, lead, tuKiem, cau, vt = [1, 3, 0, 2, 3, 1, 2, 0, 1, 3, 0, 2, 2, 1, 3, 0, 1, 2, 0, 3], giay = 900 }) {
  const [ch] = String(so).split('.');
  const mot = (n) => `<span class="eyebrow">${ch === '0' ? (n ? 'Mục 0' : 'Section 0') : (n ? `Chương ${ch}` : `Chapter ${ch}`)} · ${n ? 'Kiểm tra' : 'Check'}</span>\n<h2>${n ? 'Xem thử đọng lại được gì' : 'Check what stuck'}</h2>\n<p class="lead">${md(lead[n])}</p>\n<h3>${n ? 'Tự kiểm trước khi làm' : 'Self-check before you start'}</h3>\n<ul>\n${tuKiem.map((x) => `<li>${md(x[n])}</li>`).join('\n')}\n</ul>`;
  // quiz hiện chữ thường: bỏ dấu ` bằng nháy, giữ nguyên chữ
  const c = (x) => (Array.isArray(x) ? (x[0] === x[1] ? x[0] : x.join('|||')) : x);
  return {
    title: `${so} — ${ten[0]}|||${so} — ${ten[1]}`, slug, type: 'QUIZ', isFreePreview: true, description: moTa,
    content: `\n<div class="ml-en">\n${mot(0)}\n</div>\n<div class="ml-vi">\n${mot(1)}\n</div>\n`,
    quiz: { timeLimitSeconds: giay, questions: cau.map(([q, op, gt], i) => { const v = vt[i % vt.length] % op.length; const sai = op.slice(1); const options = [...sai.slice(0, v), op[0], ...sai.slice(v)].map(c); return { question: c(q), options, correctIndex: v, points: 1, explanation: `EN: ${gt[0]}|||VI: ${gt[1]}` }; }) },
  };
}
/** Ghép bài đã soạn vào khung theo slug; bài mới chưa có trong khung là lỗi (thêm vào khung trước). */
export const ghep = (sec, soan) => {
  const m = new Map(soan.map((l) => [l.slug, l]));
  for (const l of soan) if (!sec.lessons.some((x) => x.slug === l.slug)) throw new Error(`agents: bài soạn ${l.slug} không có trong khung`);
  return { ...sec, lessons: sec.lessons.map((l) => m.get(l.slug) ?? l) };
};
