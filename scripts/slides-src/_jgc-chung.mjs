/**
 * _jgc-chung.mjs — khuôn slide khoá /courses/jenkins-gitlab-ci (deck jgc-CC-B, 09/12/2026). CHÉP từ `_k8s-chung.mjs` (khuôn PG
 * chủ kênh đã duyệt 25/10/2026 + phần hình của khoá Kubernetes) — giữ nguyên dáng FU: nền trắng, tiêu đề xám căn giữa + gạch
 * mảnh, dải chân cam–nâu "Jenkins & GitLab CI · <chương>" + số trang, logo "CuongThai.com" góc trái, KHÔNG logo/tên FPT.
 * Slide FULL TIẾNG ANH. KHÔNG sửa `_pg-chung.mjs` / `_k8s-chung.mjs` / `_render-slides.mjs` (dùng chung).
 *
 *   import { lamDeck, jf, yml, sh, two, box, kw, vsd, c, ic, icards, hub, cmp, layers, flow, timeline, loop, stageView, glPipe, hx } from './_jgc-chung.mjs';
 *   export const deck = { key: 'jgc-02-1', code: 'JGC 2.1', title: 'pipeline, agent, stages, steps', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };
 *   export const slides = lamDeck({ chuong: 'Chapter 2 — Declarative Jenkinsfile', bai: '2.1' }, [ { cover: true, t: '…', sub: '…' }, … ]);
 *
 * Khác `_k8s-chung.mjs`:
 *   - mặc định khoa 'Jenkins & GitLab CI', duong 'courses/jenkins-gitlab-ci', bieuTuong '🛠️'; meta.nhanBai đè nhãn góc phải.
 *   - jf(src, opts) = khối Jenkinsfile (Groovy) tô màu; yml() = .gitlab-ci.yml / JCasC. Trong chuỗi JS nhớ viết `\${…}` cho
 *     cú pháp Groovy/GitLab thật (in ra đúng `${…}`).
 *   - VÁ bài học khoá K8s (09/12/2026):
 *       · `.pg .nd>svg{flex:none}` — SVG đặt thẳng trong khung nội dung không còn bị flex bóp âm thầm.
 *       · layers(): bỏ min-width:220px cứng; nhãn rộng theo opts.kw (mặc định 150px; 0 ⇒ tự co); opts.doc ⇒ mô tả xuống dòng
 *         dưới nhãn (cột hẹp + nhãn dài).
 *       · màu 3 chữ số luôn qua hx() trước khi ghép hậu tố trong suốt (đã export hx cho deck tự vẽ SVG).
 *       · cỡ chữ khối mã: opts.fs (px) cho sql/jf/yml/sh/psql — thay vì ép tay từng deck (lh tự tính, opts.lh đè).
 *   - HÌNH thêm: stageView() = Stage View kiểu Jenkins (các stage + trạng thái) · glPipe() = đồ thị pipeline GitLab (cột stage,
 *     job có trạng thái, needs).
 * Kiểm: node scripts/_kiem-lap-day-slide.mjs --decks 'scripts/slides-src/jgc-*.mjs' (tràn ngang + trống < 70 %), rồi MỞ ẢNH RA NHÌN.
 */
import hljs from 'highlight.js';
import { NE_VOI } from './_bia-voi.mjs';

export const CSS = `<style>
.pg{position:fixed;inset:0;z-index:50;background:#fff;font-family:Arial,"Helvetica Neue","Arial Unicode MS",sans-serif;
  color:#404040;display:flex;flex-direction:column}
.pg .logo{position:absolute;top:12px;left:18px;display:flex;align-items:center;gap:8px;font-weight:800;font-size:17px;letter-spacing:.2px}
.pg .logo .o{display:flex;gap:3px}.pg .logo .o i{width:9px;height:20px;border-radius:2px;display:block}
.pg .logo .t1{color:#e06d10}.pg .logo .t2{color:#336791}
.pg .bai{position:absolute;top:14px;right:22px;font-size:14px;color:#8a8a8a;font-weight:700;letter-spacing:.4px}
.pg h2{margin:50px 110px 0;font-size:40px;line-height:1.15;font-weight:700;color:#404040;text-align:center}
.pg hr{border:0;border-top:1.5px solid #bfbfbf;margin:12px 70px 0}
.pg .nd{flex:1;padding:22px 84px 10px;font-size:24px;line-height:1.42;display:flex;flex-direction:column;
  justify-content:flex-start;gap:12px;overflow:hidden}
.pg .nd.giua{justify-content:center}
.pg .nd.to{font-size:28px;line-height:1.45;gap:16px}.pg .nd.to li{margin-bottom:4px}.pg .nd.to .o{font-size:24px}.pg .nd.to .card p{font-size:22px}.pg .nd.to .card .h{font-size:24px}.pg .nd.to .steps>div{font-size:26px}
.pg .nd ul,.pg .nd ol{padding-left:30px;display:flex;flex-direction:column;gap:7px;margin:0}
.pg .nd li::marker{color:#e08a1e;font-weight:700}
.pg .nd b,.pg .nd strong{color:#262626}
.pg .nd .do{color:#d42020;font-weight:700}.pg .nd .xanh{color:#1f7a45;font-weight:700}.pg .nd .lam{color:#336791;font-weight:700}
.pg .nd .nho{font-size:19px;color:#666}
.pg .nd code.i{font-family:"SF Mono",Menlo,Consolas,monospace;font-size:.88em;background:#f3f0ea;border:1px solid #e3dccf;border-radius:5px;padding:0 5px;color:#7a3d12}
.pg .nd table.t{border-collapse:collapse;font-size:19px;width:100%}
.pg .nd table.t th,.pg .nd table.t td{border:1.5px solid #bfbfbf;padding:6px 9px;text-align:left;vertical-align:top}
.pg .nd table.t th{background:#e08a1e;color:#fff}
.pg .nd table.t tr:nth-child(even) td{background:#fbe9dc}
.pg .nd .hai{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start}
.pg .nd .hai.r37{grid-template-columns:3fr 7fr}.pg .nd .hai.r73{grid-template-columns:7fr 3fr}
.pg .nd .hai.r46{grid-template-columns:4fr 6fr}.pg .nd .hai.r64{grid-template-columns:6fr 4fr}
.pg .nd .ba{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;align-items:start}
.pg .nd .o{border-left:6px solid #e08a1e;background:#fff7ef;padding:9px 15px;border-radius:0 8px 8px 0;font-size:21px}
.pg .nd .o.ok{border-color:#2f7d4f;background:#f1f9f4}.pg .nd .o.bad{border-color:#c0392b;background:#fdf0ee}
.pg .nd .o.info{border-color:#336791;background:#eef4fa}
.pg .nd .o .h{font-weight:800;font-size:17px;letter-spacing:.5px;text-transform:uppercase;margin-bottom:3px;color:#9a4a12}
.pg .nd .o.ok .h{color:#1f6b40}.pg .nd .o.bad .h{color:#a52a1d}.pg .nd .o.info .h{color:#245077}
.pg .nd .card{text-align:left;border:1.5px solid #e3c9ae;border-radius:10px;padding:12px 14px;background:#fffaf5}
.pg .nd .card .h{font-weight:800;color:#b85a2b;font-size:21px;margin-bottom:5px}
.pg .nd .card p{font-size:19px;line-height:1.38;margin:0}
.pg .nd .card b,.pg .nd .card strong{display:inline;font-size:inherit;color:#262626;margin:0}
.pg .nd .steps{display:flex;flex-direction:column;gap:9px}
.pg .nd .steps>div{display:flex;gap:12px;align-items:flex-start;font-size:22px}
.pg .nd .steps .n{flex:0 0 32px;height:32px;border-radius:50%;background:#e08a1e;color:#fff;font-weight:800;font-size:18px;
  display:flex;align-items:center;justify-content:center;margin-top:1px}
.pg .nd .kw{display:inline-flex;align-items:baseline;gap:6px;background:#eef4fa;border:1.5px solid #c9dbec;border-radius:8px;padding:2px 9px}
.pg .nd .kw b{color:#245077}.pg .nd .kw span{font-size:.82em;color:#555}
.pg .nd .cap{font-size:16px;color:#777;margin-top:4px}
/* khối mã VS Code Dark+ */
.pg .vs{background:#1e1e1e;border-radius:9px;padding:11px 14px;font-family:"SF Mono",Menlo,Consolas,monospace;
  font-size:17px;line-height:1.48;color:#d4d4d4;text-align:left;overflow:hidden;white-space:pre;margin:0}
.pg .vs.sm{font-size:15px;line-height:1.42;padding:9px 12px}
.pg .vs .ln{display:block}.pg .vs .ln.hl{background:rgba(255,213,79,.17);box-shadow:inset 4px 0 0 #ffd54f;margin:0 -14px;padding:0 14px}
.pg .vs .hljs-keyword{color:#569cd6}.pg .vs .hljs-string{color:#ce9178}.pg .vs .hljs-number{color:#b5cea8}
.pg .vs .hljs-comment{color:#6a9955;font-style:italic}.pg .vs .hljs-title,.pg .vs .hljs-built_in{color:#dcdcaa}
.pg .vs .hljs-type{color:#4ec9b0}.pg .vs .hljs-literal{color:#569cd6}.pg .vs .hljs-variable,.pg .vs .hljs-params,.pg .vs .hljs-attr{color:#9cdcfe}
.pg .vs .hljs-operator,.pg .vs .hljs-punctuation{color:#d4d4d4}.pg .vs .hljs-meta{color:#c586c0}.pg .vs .hljs-symbol{color:#9cdcfe}
/* terminal psql */
.pg .term{background:#0f1720;border-radius:9px;overflow:hidden;font-family:"SF Mono",Menlo,Consolas,monospace;margin:0}
.pg .term .tb{background:#24303d;color:#a9b7c6;font-size:13px;padding:5px 12px;display:flex;gap:7px;align-items:center}
.pg .term .tb i{width:10px;height:10px;border-radius:50%;display:inline-block}
.pg .term pre{margin:0;padding:10px 14px;font-size:16px;line-height:1.42;color:#d6dde6;white-space:pre;overflow:hidden;font-family:inherit}
.pg .term.sm pre{font-size:14px;line-height:1.38}
.pg .term .pr{color:#7ee787}.pg .term .er{color:#ff7b72;font-weight:700}.pg .term .nt{color:#f2cc60}.pg .term .dim{color:#7d8b99}
.pg .term .pl{display:inline}.pg .term .hl{background:rgba(255,213,79,.22)}
/* bảng dữ liệu */
.pg .nd table.d{border-collapse:collapse;font-family:"SF Mono",Menlo,Consolas,monospace;font-size:17px}
.pg .nd table.d th{background:#336791;color:#fff;padding:5px 10px;border:1.5px solid #2a567a;text-align:left}
.pg .nd table.d td{padding:4px 10px;border:1.5px solid #c9d5e2;background:#fff}
.pg .nd table.d tr.hl td{background:#fff3c4}.pg .nd table.d tr.mo td{opacity:.35}.pg .nd table.d tr.bo td{background:#fde2e0;text-decoration:line-through}
.pg .nd table.d td.null{color:#9a9a9a;font-style:italic}.pg .nd table.d td.c{background:#fff3c4;font-weight:700}
.pg .nd .tcap{font-family:Arial,sans-serif;font-size:16px;font-weight:700;color:#336791;margin-bottom:3px}
/* sai / đúng */
.pg .nd .vsd{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.pg .nd .vsd>div{border-radius:10px;padding:10px 12px}
.pg .nd .vsd .sai{background:#fdf0ee;border:2px solid #e3a59c}.pg .nd .vsd .dung{background:#f1f9f4;border:2px solid #9fd0b2}
.pg .nd .vsd .h{font-weight:800;font-size:19px;margin-bottom:6px}.pg .nd .vsd .sai .h{color:#b0281a}.pg .nd .vsd .dung .h{color:#1f6b40}
/* chân */
.pg .chan{height:58px;background:#b85a2b;border-top:9px solid #e08a1e;display:flex;align-items:center;
  justify-content:center;position:relative;color:#fff;font-size:14px;letter-spacing:.6px;text-transform:uppercase}
.pg .chan .so{position:absolute;right:40px;font-size:16px;letter-spacing:0}
.pg .chan .tr{position:absolute;left:40px;font-size:13px;letter-spacing:.4px;text-transform:none;opacity:.9}
/* bìa */
.pg.bia{justify-content:center}
.pg.bia .khoi{margin:0 120px;display:flex;flex-direction:column;gap:16px}
.pg.bia .nhan{align-self:flex-start;background:#e08a1e;color:#fff;font-weight:800;font-size:18px;padding:5px 14px;border-radius:4px;letter-spacing:.6px}
.pg.bia h1{font-size:58px;line-height:1.1;color:#404040;font-weight:800;margin:0;letter-spacing:0}.pg.bia h1::after{display:none}
.pg.bia .phu{font-size:27px;color:#666;line-height:1.35}
.pg.bia .gach{width:140px;height:6px;background:#e08a1e;border-radius:3px}
.pg.bia .voi{position:absolute;right:110px;top:170px;font-size:150px;opacity:.95}
.pg.bia .dai{position:absolute;bottom:0;left:0;right:0;height:62px;background:#b85a2b;border-top:9px solid #e08a1e;
  display:flex;align-items:center;justify-content:center;color:#fff;font-size:15px;letter-spacing:.8px;text-transform:uppercase}
</style>`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export { esc };

const LOGO = `<span class="logo"><span class="o"><i style="background:#336791"></i><i style="background:#e08a1e"></i><i style="background:#2f9d58"></i></span>` +
  `<span><span class="t1">CuongThai</span><span class="t2">.com</span></span></span>`;

/**
 * Khối SQL tô màu Dark+ (highlight.js 'pgsql' — hiểu cả PL/pgSQL).
 * opts: { sm, hl: [số dòng 1-based cần tô], lang: 'pgsql'|'sql'|'bash'|'javascript'|'typescript'|'json'|'java'|'prisma→typescript' }
 */
export function sql(src, opts = {}) {
  const { sm = false, hl = [], lang = 'pgsql', fs, lh, dsl = false } = opts;
  let html = hljs.highlight(src.replace(/\n$/, ''), { language: lang }).value;
  if (dsl) html = dslHl(html);
  // tách theo dòng nhưng giữ thẻ span mở xuyên dòng
  const out = []; let open = [];
  for (const line of html.split('\n')) {
    const pre = open.join('');
    const tags = line.match(/<span[^>]*>|<\/span>/g) || [];
    for (const t of tags) t === '</span>' ? open.pop() : open.push(t);
    out.push(pre + line + '</span>'.repeat(open.length));
  }
  const st = fs ? ` style="font-size:${fs}px;line-height:${lh ?? (fs >= 17 ? 1.48 : fs >= 15 ? 1.42 : 1.36)}"` : '';
  return `<pre class="vs${sm ? ' sm' : ''}"${st}>` + out.map((l, i) => `<span class="ln${hl.includes(i + 1) ? ' hl' : ''}">${l || ' '}</span>`).join('') + `</pre>`;
}

/**
 * Cửa sổ psql/terminal. text: chép NGUYÊN output thật (psql 17). Tự tô: dòng dấu nhắc `xxx=#`/`$ ` xanh, ERROR/FATAL đỏ,
 * NOTICE/WARNING/HINT/DETAIL vàng. opts: { title='psql 17 · pgcourse', sm, hl: [dòng cần tô nền] }
 */
export function psql(text, opts = {}) {
  const { title = 'terminal', sm = false, hl = [], fs, lh } = opts;
  const lines = String(text).replace(/\n$/, '').split('\n').map((l, i) => {
    let h = esc(l);
    if (/^\S*[=\-]#\s|^\S*[=\-]>\s|^\$ /.test(l)) h = h.replace(/^(\S*[=\-][#>]\s|\$ )/, '<span class="pr">$1</span>');
    else if (/^(ERROR|FATAL|PANIC|Error from server|error:|Error:)/.test(l)) h = `<span class="er">${h}</span>`;
    else if (/^(NOTICE|WARNING|HINT|DETAIL|INFO|LINE \d)/.test(l)) h = `<span class="nt">${h}</span>`;
    else if (/^\(\d+ rows?\)$|^(INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|BEGIN|COMMIT|ROLLBACK|SET|SELECT \d)/.test(l)) h = `<span class="dim">${h}</span>`;
    return `<span class="pl${hl.includes(i + 1) ? ' hl' : ''}">${h || ' '}</span>`;
  });
  return `<div class="term${sm ? ' sm' : ''}"><div class="tb"><i style="background:#ff5f56"></i><i style="background:#ffbd2e"></i><i style="background:#27c93f"></i>&nbsp;${esc(title)}</div><pre${fs ? ` style="font-size:${fs}px;line-height:${lh ?? (fs >= 16 ? 1.42 : 1.36)}"` : ''}>${lines.join('\n')}</pre></div>`;
}

/** Lệnh shell (bash) trong terminal. */
export const sh = (text, opts = {}) => psql(text, { title: 'terminal', ...opts });

/** SQL rồi output thật bên dưới (hoặc cạnh nhau: opts.ngang). */
export function run(src, out, opts = {}) {
  const { ngang = false, sm = true, hl = [], hlOut = [], title, fs, lang = 'pgsql' } = opts;
  const a = sql(src, { sm, hl, fs, lang }), b = psql(out, { sm, hl: hlOut, title, fs });
  return ngang ? `<div class="hai">${a}${b}</div>` : `${a}${b}`;
}

/**
 * Bảng dữ liệu (kết quả/minh hoạ). rows: mảng mảng; null ⇒ ô NULL nghiêng xám.
 * opts: { cap, hl: [chỉ số dòng 0-based tô vàng], mo: [...mờ], bo: [...gạch bỏ], o: [[r,c]...] ô tô, w }
 */
export function tbl(cols, rows, opts = {}) {
  const { cap = '', hl = [], mo = [], bo = [], o = [], w } = opts;
  const isO = (r, c) => o.some(([a, b]) => a === r && b === c);
  const body = rows.map((r, i) => `<tr class="${hl.includes(i) ? 'hl' : mo.includes(i) ? 'mo' : bo.includes(i) ? 'bo' : ''}">` +
    r.map((v, j) => v === null ? `<td class="null${isO(i, j) ? ' c' : ''}">NULL</td>` : `<td${isO(i, j) ? ' class="c"' : ''}>${v}</td>`).join('') + '</tr>').join('');
  return `<div${w ? ` style="width:${w}px"` : ''}>${cap ? `<div class="tcap">${cap}</div>` : ''}<table class="d"><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr>${body}</table></div>`;
}

/* Khác _pg-chung: mỗi cột được BỌC trong .k8-col (cột có nhiều khối vẫn đứng chung một ô lưới). */
const col = (x) => `<div class="k8-col">${x}</div>`;
export const two = (a, b, ti = '') => `<div class="hai ${ti}">${col(a)}${col(b)}</div>`;
export const three = (a, b, c) => `<div class="ba">${col(a)}${col(b)}${col(c)}</div>`;
/** Hộp ghi chú. kind: '' (cam) | 'xanh' (đúng/mẹo) | 'do2' (sai/cảnh báo) | 'lam' (thông tin). */
const KIND = { xanh: 'ok', do2: 'bad', lam: 'info', ok: 'ok', bad: 'bad', info: 'info' };
export const box = (h, html, kind = '') => `<div class="o ${KIND[kind] || ''}">${h ? `<div class="h">${h}</div>` : ''}${html}</div>`;
export const card = (h, p) => `<div class="card"><div class="h">${h}</div><p>${p}</p></div>`;
export const cards = (items, cot = 3) => `<div style="display:grid;grid-template-columns:repeat(${cot},1fr);gap:14px">${items.map(([h, p]) => card(h, p)).join('')}</div>`;
export const steps = (items) => `<div class="steps">${items.map((t, i) => `<div><span class="n">${i + 1}</span><span>${t}</span></div>`).join('')}</div>`;
/** Thuật ngữ: kw('MVCC', 'Multi-Version Concurrency Control') */
export const kw = (t, giai = '') => `<span class="kw"><b>${t}</b>${giai ? `<span>${giai}</span>` : ''}</span>`;
/** Sai ✗ / Đúng ✓ hai cột. */
export const vsd = (sai, dung, hs = '✗ Wrong', hd = '✓ Right') => `<div class="vsd"><div class="sai"><div class="h">${hs}</div>${sai}</div><div class="dung"><div class="h">${hd}</div>${dung}</div></div>`;
/** Mã nội dòng. */
export const c = (t) => `<code class="i">${esc(t)}</code>`;
export const cap = (t) => `<div class="cap">${t}</div>`;

/**
 * Sơ đồ luồng ngang bằng SVG: các hộp nối mũi tên. items: [{ t: 'Parser', s?: 'checks syntax', mau?: '#336791' }]
 */
export function flow(items, opts = {}) {
  const { w = 1110, h = 150, fs = 20 } = opts;
  const n = items.length, gap = 46, bw = (w - gap * (n - 1)) / n;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">` +
    `<defs><marker id="mt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.mau || '#336791');
    const bh = Math.min(96, h - 6); // h < 102 ⇒ hộp co theo khung (trước đây 96 cố định ⇒ bị cắt mép trên/dưới)
    s += `<rect x="${x + 2}" y="${h / 2 - bh / 2}" width="${bw - 4}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="${h / 2 - (it.s ? 6 : -7)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${m}">${it.t}</text>`;
    if (it.s) s += `<text x="${x + bw / 2}" y="${h / 2 + 22}" text-anchor="middle" font-size="${fs - 5}" fill="#555">${it.s}</text>`;
    if (i < n - 1) s += `<line x1="${x + bw + 2}" y1="${h / 2}" x2="${x + bw + gap - 4}" y2="${h / 2}" stroke="#b85a2b" stroke-width="3" marker-end="url(#mt)"/>`;
  });
  return s + '</svg>';
}

/**
 * Dòng thời gian HAI phiên (transaction) chen nhau. rows: [[t, 'SQL phiên A' | '', 'SQL phiên B' | '', ghi chú?, mau?]]
 * Dùng cho Ch11 (isolation/lock/deadlock) — bảng 3 cột có cột thời gian.
 */
export function hai_phien(rows, opts = {}) {
  const { a = 'Session A', b = 'Session B', fs = 16 } = opts;
  const tr = rows.map(([t, x, y, ghi, mau]) => `<tr${mau ? ` style="background:${mau}"` : ''}><td style="color:#888;font-weight:700;text-align:center">${t}</td>` +
    `<td><code style="font-size:${fs}px">${x ? esc(x) : ''}</code></td><td><code style="font-size:${fs}px">${y ? esc(y) : ''}</code></td>` +
    `<td style="font-size:${fs}px;color:#555">${ghi || ''}</td></tr>`).join('');
  return `<table class="t" style="font-size:${fs}px"><tr><th style="width:60px">t</th><th>${a}</th><th>${b}</th><th style="width:300px">what happens</th></tr>${tr}</table>`;
}

/** Một slide. */
export function pg({ t, body = '', topic, bai = '', page, cover = false, sub = '', nhan = '', giua = false, to = false,
  khoa = 'Jenkins & GitLab CI', duong = 'courses/jenkins-gitlab-ci', bieuTuong = '🛠️', khau = 'from Jenkinsfile to .gitlab-ci.yml' }) {
  if (cover) {
    return `${CSS}${K8CSS}<div class="pg bia">${LOGO}<div class="khoi">${nhan ? `<span class="nhan">${nhan}</span>` : ''}` +
      `<h1>${t}</h1><div class="gach"></div>${sub ? `<div class="phu">${sub}</div>` : ''}</div><div class="voi">${bieuTuong}</div>${NE_VOI}` +
      `<div class="dai">${khoa} — ${khau} · cuongthai.com</div></div>`;
  }
  return `${CSS}${K8CSS}<div class="pg">${LOGO}${bai ? `<span class="bai">${bai}</span>` : ''}<h2>${t}</h2><hr>` +
    `<div class="nd${giua ? ' giua' : ''}${to ? ' to' : ''}">${body}</div><div class="chan"><span class="tr">cuongthai.com/${duong}</span>${topic}<span class="so">${page}</span></div></div>`;
}

/**
 * Dựng mảng slides cho `_render-slides.mjs`, tự đánh số trang.
 * meta: { chuong: 'Chapter 9 — Indexes', bai: '9.1' }  (chuong in ở dải chân, bai ở góc phải trên + nhãn bìa)
 * Tuỳ chọn cho MÔN KHÁC (mặc định = PostgreSQL, deck pg-* không đổi gì):
 *   khoa: 'Data Structures' · duong: 'academy/csd201' · bieuTuong: '🌳' · khau: 'from zero to the final exam'
 */
export function lamDeck(meta, items) {
  const { khoa = 'Jenkins & GitLab CI', duong, bieuTuong, khau } = meta;
  const topic = `${khoa} · ${meta.chuong}`;
  const baiNhan = meta.nhanBai ?? (meta.bai ? `Lesson ${meta.bai}` : '');
  return items.map((it, i) => ({
    t: '', kind: undefined,
    body: pg({ khoa, ...(duong && { duong }), ...(bieuTuong && { bieuTuong }), ...(khau && { khau }), ...it, topic, bai: baiNhan, page: i + 1, nhan: it.nhan ?? `${meta.chuong}${baiNhan ? ` · ${baiNhan}` : ''}` }),
  }));
}

/* ═════════════════════ PHẦN THÊM (từ khoá Kubernetes, tiền tố lớp k8- giữ nguyên) + vá cho Jenkins & GitLab CI ═════════════════════ */

export const K8CSS = `<style>
.pg .nd .k8-col{display:flex;flex-direction:column;gap:12px;min-width:0}
.pg .nd .k8-col>svg{max-width:100%;height:auto;flex:none}
.pg .nd>svg{flex:none;max-width:100%}
.pg .nd .term,.pg .nd pre.vs,.pg .nd .k8-col>.term,.pg .nd .k8-col>pre.vs{flex:none}
.pg .vs .hljs-bullet{color:#d4d4d4}.pg .vs .hljs-section{color:#569cd6}
.pg .nd .k8-ig{display:grid;gap:14px}
.pg .nd .k8-icard{border:1.5px solid #e3c9ae;border-radius:11px;padding:11px 14px;background:#fffaf5;display:flex;flex-direction:column;gap:5px}
.pg .nd .k8-ich{display:flex;align-items:center;gap:10px}
.pg .nd .k8-icb{flex:0 0 44px;height:44px;border-radius:50%;border:1.8px solid;display:flex;align-items:center;justify-content:center;background:#fff}
.pg .nd .k8-ich b{font-size:21px;line-height:1.2;min-width:0;overflow-wrap:anywhere}
.pg .nd .k8-icard p{font-size:18.5px;line-height:1.36;margin:0;color:#404040}
.pg .nd.to .k8-icard p{font-size:21px}.pg .nd.to .k8-ich b{font-size:23px}
.pg .nd table.k8-cmp{border-collapse:collapse;width:100%;font-size:19px}
.pg .nd table.k8-cmp th,.pg .nd table.k8-cmp td{border:1.5px solid #cfcfcf;padding:7px 10px;text-align:left;vertical-align:top;line-height:1.32}
.pg .nd table.k8-cmp th{color:#fff;font-size:19px}
.pg .nd table.k8-cmp td.k8-k{font-weight:700;color:#fff;background:#336791;white-space:nowrap}
.pg .nd table.k8-cmp td.k8-k b,.pg .nd table.k8-cmp td.k8-k strong{color:#fff}
.pg .nd table.k8-cmp tr:nth-child(odd) td:not(.k8-k){background:#fbf6f0}
.pg .nd .k8-ly{display:flex;flex-direction:column;gap:8px}
.pg .nd .k8-l{display:flex;align-items:center;gap:14px;border-radius:10px;padding:9px 16px;border:1.8px solid}
.pg .nd .k8-l>svg{flex:none}
.pg .nd .k8-l b{font-size:22px;flex:none;line-height:1.2}.pg .nd .k8-l span{font-size:19px;color:#444;line-height:1.3;min-width:0}
.pg .nd .k8-col .k8-l{gap:10px;padding:8px 12px}.pg .nd .k8-col .k8-l b{font-size:20px}.pg .nd .k8-col .k8-l span{font-size:17.5px}
.pg .nd.to .k8-l{padding:13px 18px}.pg .nd.to .k8-l b{font-size:24px}.pg .nd.to .k8-l span{font-size:21px}
.pg .nd .k8-l.k8-l2{flex-wrap:wrap;row-gap:1px;column-gap:10px}.pg .nd .k8-l.k8-l2 b{min-width:0!important}
.pg .nd .k8-l.k8-l2 span{flex:1 1 100%}.pg .nd .k8-l.k8-l2:has(>svg) span{padding-left:40px}
</style>`;
// gắn CSS thêm vào mọi slide (pg() in CSS đầu thân slide) — chỉ THÊM, không đổi khuôn

const ICON = {
  server: '<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',
  box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  pod: '<path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/><circle cx="12" cy="12" r="3.2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  db: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
  cloud: '<path d="M7 18h10.5a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.3 9.2 4.5 4.5 0 0 0 7 18z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/>',
  warn: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.5h.01"/>',
  x: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
  git: '<circle cx="6" cy="6" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="9" r="2.2"/><path d="M6 8.2v7.6M18 11.2c0 3-3 4-6.5 4.6L8 16.5"/>',
  key: '<circle cx="8" cy="14" r="4"/><path d="M11 11l9-9M16 6l3 3M14 8l2 2"/>',
  file: '<path d="M6 2.5h8l5 5v14H6z"/><path d="M14 2.5v5h5M9 13h7M9 17h7"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  term: '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M6.5 9l3 3-3 3M12 15h5"/>',
  net: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v5M12 12.5L6.5 17M12 12.5l5.5 4.5"/>',
  layers: '<path d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"/>',
  rocket: '<path d="M12 2.5c3.5 2 5.5 5.6 5.5 10l-2.5 3.5h-6L6.5 12.5c0-4.4 2-8 5.5-10z"/><circle cx="12" cy="9.5" r="1.8"/><path d="M9 16l-2.5 4M15 16l2.5 4M12 16v5"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
  book: '<path d="M4 4.5h6.5a2 2 0 0 1 2 2V20a1.8 1.8 0 0 0-1.8-1.8H4zM20 4.5h-6.5a2 2 0 0 0-2 2V20a1.8 1.8 0 0 1 1.8-1.8H20z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.5"/>',
  folder: '<path d="M3 6.5a1.5 1.5 0 0 1 1.5-1.5h5l2 2.5h8a1.5 1.5 0 0 1 1.5 1.5v9.5A1.5 1.5 0 0 1 19.5 20h-15A1.5 1.5 0 0 1 3 18.5z"/>',
  helm: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v8M12 14v8M2 12h8M14 12h8M5 5l5.6 5.6M13.4 13.4L19 19M19 5l-5.6 5.6M10.6 13.4L5 19"/>',
  fire: '<path d="M12 21.5c4 0 7-2.8 7-6.8 0-4.5-4-6.7-4.5-11.2-2.5 1.8-4 4.4-4 7-1.2-.8-2-2.2-2-3.5C6.5 9 5 11.6 5 14.7c0 4 3 6.8 7 6.8z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  heart: '<path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z"/><path d="M5 12h3.5l1.5-3 2.5 6 1.5-3H19"/>',
  sync: '<path d="M20 11a8 8 0 0 0-14.3-4.7M4 13a8 8 0 0 0 14.3 4.7"/><path d="M5 2.5v4h4M19 21.5v-4h-4"/>',
  laptop: '<rect x="4" y="4.5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-7"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2.5v3M15 2.5v3M9 18.5v3M15 18.5v3M2.5 9h3M2.5 15h3M18.5 9h3M18.5 15h3"/>',
  bolt: '<path d="M13 2.5L4.5 13.5h6.5L10 21.5l8.5-11H12z"/>',
  door: '<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18"/><circle cx="15" cy="12.5" r=".9"/>',
  phone: '<path d="M5 3.5h3.5l2 5-2.5 1.5a11 11 0 0 0 6 6l1.5-2.5 5 2V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5.5a2 2 0 0 1 2-2z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3.5-3.5a4 4 0 0 0-5.7-5.7L12 6.3"/><path d="M14 10a4 4 0 0 0-5.7 0l-3.5 3.5a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
  trash: '<path d="M4 6.5h16M9 6.5V4h6v2.5M6 6.5l1 14h10l1-14"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  map: '<path d="M3 6l6-2.5 6 2.5 6-2.5v14.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 3.5v14.5M15 6v14.5"/>',
  plug: '<path d="M9 2.5v5M15 2.5v5M6 7.5h12v3a6 6 0 0 1-12 0z"/><path d="M12 16.5v5"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  merge: '<circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="12" r="2.2"/><path d="M6 7.2v9.6M6 7.5c0 3 3 4.5 9.8 4.5"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  flag: '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
  puzzle: '<path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4v-4a2 2 0 1 0 0-4z"/>',
  pipe: '<circle cx="4.5" cy="12" r="2.3"/><circle cx="12" cy="12" r="2.3"/><circle cx="19.5" cy="12" r="2.3"/><path d="M6.8 12h2.9M14.3 12h2.9"/>',
  branch: '<circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="7" r="2.2"/><path d="M6 7.2v9.6M18 9.2c0 4-6 4-11 7.6"/>',
  history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3 3.5v4h4M12 7.5v5l3 2"/>',
  robot: '<rect x="4.5" y="8" width="15" height="11" rx="2.5"/><circle cx="9.5" cy="13.5" r="1.3"/><circle cx="14.5" cy="13.5" r="1.3"/><path d="M12 8V4.5M10 4.5h4M2.5 13v2M21.5 13v2"/>',
  bug: '<rect x="7.5" y="8" width="9" height="12" rx="4.5"/><path d="M9.5 8a2.5 2.5 0 0 1 5 0M3.5 12h4M16.5 12h4M4.5 18l3-2M19.5 18l-3-2M4.5 6.5l3 2.5M19.5 6.5l-3 2.5"/>',
};
export const ICONS = Object.keys(ICON);

/** Icon SVG nét mảnh. ic('pod', { s: 28, m: '#336791' }); trong SVG khác: ic('db', { x: 10, y: 20, s: 32 }). */
export function ic(name, opts = {}) {
  const { s = 28, m = '#336791', sw = 1.8, x, y } = opts;
  if (!ICON[name]) throw new Error(`ic(): không có icon "${name}" — có: ${ICONS.join(', ')}`);
  const pos = x !== undefined ? ` x="${x}" y="${y}"` : ' style="vertical-align:middle;flex:none"';
  return `<svg${pos} width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${m}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</svg>`;
}

/** Thẻ có icon. items: [[icon, title, text, mau?]], cot = số cột. */
export function icards(items, cot = 3) {
  return `<div class="k8-ig" style="grid-template-columns:repeat(${cot},1fr)">` + items.map(([i, h, p, m0 = '#b85a2b'], _k, _a, m = hx(m0)) =>
    `<div class="k8-icard" style="border-color:${m}55"><div class="k8-ich"><span class="k8-icb" style="border-color:${m};background:${m}12">${ic(i, { s: 26, m })}</span><b style="color:${m}">${h}</b></div>${p ? `<p>${p}</p>` : ''}</div>`).join('') + '</div>';
}

/** Cỡ chữ vừa khung: ước lượng rộng ≈ k × cỡ × số ký tự (Arial, đậm k≈0,6, thường k≈0,53). */
const vua = (txt, avail, base, k = 0.6, min = 12) => Math.max(min, Math.min(base, Math.floor(avail / (String(txt).replace(/<[^>]+>/g, '').length * k))));
/** Màu 3 chữ số (#666) ⇒ 6 chữ số, để ghép hậu tố độ trong suốt (`${m}12`) không ra mã màu hỏng (ô tô đen) — vá 09/12/2026. */
export const hx = (m) => (/^#[0-9a-f]{3}$/i.test(m) ? '#' + [...m.slice(1)].map((ch) => ch + ch).join('') : m);
const xe = (s) => String(s).replace(/&(?!amp;|lt;|gt;|quot;|#)/g, '&amp;');

/**
 * Sơ đồ trung tâm–nhánh (SVG). center: { t, s?, i? }, branches: [{ t, s?, i?, mau? }] — chia đều 2 cột trái/phải.
 * opts: { w=1110, h (tự tính), bw=350 (rộng hộp nhánh), mau='#336791' (tâm) }
 */
export function hub(center, branches, opts = {}) {
  const { w = 1110, bw = 350, mau = '#336791', bh = 74 } = opts;
  const n = branches.length, rows = Math.ceil(n / 2);
  const gapY = opts.gapY ?? 16;
  const h = opts.h ?? Math.max(300, rows * (bh + gapY) + 10);
  const cw = opts.cw ?? 280, ch = opts.ch ?? 130, cx = w / 2, cy = h / 2;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`;
  const pos = [];
  const left = branches.slice(0, rows), right = branches.slice(rows);
  const place = (arr, side) => {
    const tot = arr.length * bh + (arr.length - 1) * gapY, y0 = (h - tot) / 2;
    arr.forEach((b, k) => pos.push({ b, x: side ? w - bw - 2 : 2, y: y0 + k * (bh + gapY), side }));
  };
  place(left, 0); place(right, 1);
  for (const p of pos) {
    const yM = p.y + bh / 2, x1 = p.side ? p.x : p.x + bw, x2 = p.side ? cx + cw / 2 : cx - cw / 2;
    const m = hx(p.b.mau || '#e08a1e');
    s += `<path d="M${x2},${cy} C${(x1 + x2) / 2},${cy} ${(x1 + x2) / 2},${yM} ${x1},${yM}" fill="none" stroke="${m}" stroke-width="2.5" stroke-dasharray="${p.b.net ? '6 5' : ''}"/>`;
    s += `<circle cx="${x1}" cy="${yM}" r="5" fill="${m}"/>`;
  }
  for (const p of pos) {
    const m = hx(p.b.mau || '#e08a1e'), hasI = !!p.b.i, tx = p.x + (hasI ? 60 : 16), avail = bw - (hasI ? 72 : 30);
    s += `<rect x="${p.x}" y="${p.y}" width="${bw}" height="${bh}" rx="12" fill="${m}12" stroke="${m}" stroke-width="2"/>`;
    if (hasI) s += `<circle cx="${p.x + 32}" cy="${p.y + bh / 2}" r="21" fill="#fff" stroke="${m}" stroke-width="1.6"/>` + ic(p.b.i, { x: p.x + 19, y: p.y + bh / 2 - 13, s: 26, m });
    const f1 = vua(p.b.t, avail, 20), f2 = p.b.s ? vua(p.b.s, avail, 16, 0.5) : 0;
    s += `<text x="${tx}" y="${p.y + (p.b.s ? bh / 2 - 6 : bh / 2 + 7)}" font-size="${f1}" font-weight="700" fill="${m}">${xe(p.b.t)}</text>`;
    if (p.b.s) s += `<text x="${tx}" y="${p.y + bh / 2 + 18}" font-size="${f2}" fill="#444">${xe(p.b.s)}</text>`;
  }
  s += `<rect x="${cx - cw / 2}" y="${cy - ch / 2}" width="${cw}" height="${ch}" rx="18" fill="${mau}" stroke="${mau}"/>`;
  const ci = center.i ? 1 : 0;
  if (ci) s += ic(center.i, { x: cx - 18, y: cy - ch / 2 + 12, s: 36, m: '#fff', sw: 1.7 });
  const f = vua(center.t, cw - 24, 26);
  s += `<text x="${cx}" y="${cy + (ci ? 18 : 2) + (center.s ? 0 : 8)}" text-anchor="middle" font-size="${f}" font-weight="800" fill="#fff">${xe(center.t)}</text>`;
  if (center.s) s += `<text x="${cx}" y="${cy + (ci ? 42 : 28)}" text-anchor="middle" font-size="${vua(center.s, cw - 24, 16, 0.5)}" fill="#e8f0f8">${xe(center.s)}</text>`;
  return s + '</svg>';
}

/**
 * Bảng so sánh có CỘT TIÊU CHÍ tô màu. head: ['', 'Jenkins', 'GitLab CI'], rows: [['Scale', '…', '…']]
 * opts: { hm: [màu tiêu đề từng cột], km: màu cột tiêu chí, fs, kw: rộng cột tiêu chí (px) }
 */
export function cmp(head, rows, opts = {}) {
  const { hm = [], km = '#336791', fs = 19, kw } = opts;
  const dm = ['#404040', '#e08a1e', '#336791', '#2f7d4f', '#b85a2b'];
  const th = head.map((h, i) => `<th style="background:${hm[i] || dm[i % dm.length]}${i === 0 && kw ? `;width:${kw}px` : ''}">${h}</th>`).join('');
  const tr = rows.map((r) => '<tr>' + r.map((v, i) => i === 0 ? `<td class="k8-k" style="background:${km}">${v}</td>` : `<td>${v}</td>`).join('') + '</tr>').join('');
  return `<table class="k8-cmp" style="font-size:${fs}px"><tr>${th}</tr>${tr}</table>`;
}

/** Sơ đồ tầng (trên → dưới). items: [{ t, s, i?, mau? }] ; opts.thut: thụt dần (px) để thành bậc thang. */
export function layers(items, opts = {}) {
  // kw: rộng tối thiểu cột nhãn (px) để các dòng thẳng hàng; 0 = tự co. doc: true ⇒ nhãn một dòng, mô tả xuống dòng dưới
  // (dùng trong cột hẹp khi nhãn dài — tránh phần mô tả bị ép thành cột chữ hẹp).
  const { thut = 0, kw = 150, doc = false } = opts;
  return `<div class="k8-ly">` + items.map((it, k) => {
    const m = hx(it.mau || '#336791');
    return `<div class="k8-l${doc ? ' k8-l2' : ''}" style="border-color:${m};background:${m}10;margin-left:${k * thut}px">${it.i ? ic(it.i, { s: 30, m }) : ''}<b style="color:${m}${kw ? `;min-width:${kw}px` : ''}">${it.t}</b><span>${it.s || ''}</span></div>`;
  }).join('') + '</div>';
}

/** Dòng thời gian. ev: [[mốc, tiêu đề, mô tả]], opts: { hl: [chỉ số tô xanh], h=250 } */
export function timeline(ev, opts = {}) {
  const { hl = [], w = 1110, h = 250 } = opts;
  const x0 = 110, step = (w - 220) / Math.max(1, ev.length - 1), col = step - 8;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`;
  s += `<line x1="30" y1="110" x2="${w - 30}" y2="110" stroke="#b85a2b" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M${w - 30},98 L${w - 8},110 L${w - 30},122 z" fill="#b85a2b"/>`;
  ev.forEach(([y, t, d], i) => {
    const x = x0 + i * step, mau = hl.includes(i) ? '#336791' : '#e08a1e';
    s += `<circle cx="${x}" cy="110" r="14" fill="#fff" stroke="${mau}" stroke-width="5"/>`;
    s += `<text x="${x}" y="72" text-anchor="middle" font-size="${vua(y, col, 25, 0.6)}" font-weight="800" fill="${mau}">${xe(y)}</text>`;
    s += `<text x="${x}" y="160" text-anchor="middle" font-size="${vua(t, col, 21, 0.6)}" font-weight="700" fill="#333">${xe(t)}</text>`;
    const dd = Array.isArray(d) ? d : [d];
    dd.forEach((line, k) => { s += `<text x="${x}" y="${188 + k * 22}" text-anchor="middle" font-size="${vua(line, col, 16, 0.52)}" fill="#666">${xe(line)}</text>`; });
  });
  return s + '</svg>';
}

/** Vòng lặp (SVG): items [{ t, s?, i? }] xếp quanh vòng tròn, mũi tên theo chiều kim đồng hồ; opts { c: chữ giữa, w, h, r, bw } */
export function loop(items, opts = {}) {
  const { w = 520, h = 400, r = 145, bw = 210, bh = 70, c: giua = '', cs = '' } = opts;
  const cx = w / 2, cy = h / 2, n = items.length;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e08a1e" stroke-width="4" stroke-dasharray="2 0"/>`;
  for (let i = 0; i < n; i++) {
    const m = ((-90 + (i + 0.5) * 360 / n) * Math.PI) / 180, P = [cx + r * Math.cos(m), cy + r * Math.sin(m)];
    const t = [-Math.sin(m), Math.cos(m)], nn = [Math.cos(m), Math.sin(m)];
    const pt = (a, b) => `${(P[0] + a * t[0] + b * nn[0]).toFixed(1)},${(P[1] + a * t[1] + b * nn[1]).toFixed(1)}`;
    s += `<path d="M${pt(13, 0)} L${pt(-9, 11)} L${pt(-9, -11)} z" fill="#b85a2b"/>`;
  }
  if (giua) {
    s += `<text x="${cx}" y="${cy + (cs ? -4 : 8)}" text-anchor="middle" font-size="${vua(giua, r * 1.3, 24)}" font-weight="800" fill="#336791">${xe(giua)}</text>`;
    if (cs) s += `<text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="${vua(cs, r * 1.3, 16, 0.5)}" fill="#555">${xe(cs)}</text>`;
  }
  items.forEach((it, i) => {
    const a = ((-90 + i * 360 / n) * Math.PI) / 180, x = cx + r * Math.cos(a) - bw / 2, y = cy + r * Math.sin(a) - bh / 2;
    const m = hx(it.mau || '#336791'), hasI = !!it.i, tx = x + (hasI ? 50 : bw / 2), anc = hasI ? 'start' : 'middle', avail = bw - (hasI ? 58 : 18);
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="12" fill="#fff" stroke="${m}" stroke-width="2.5"/>`;
    if (hasI) s += ic(it.i, { x: x + 12, y: y + bh / 2 - 15, s: 30, m });
    s += `<text x="${tx}" y="${y + (it.s ? bh / 2 - 4 : bh / 2 + 7)}" text-anchor="${anc}" font-size="${vua(it.t, avail, 20)}" font-weight="700" fill="${m}">${xe(it.t)}</text>`;
    if (it.s) s += `<text x="${tx}" y="${y + bh / 2 + 19}" text-anchor="${anc}" font-size="${vua(it.s, avail, 15, 0.5)}" fill="#555">${xe(it.s)}</text>`;
  });
  return s + '</svg>';
}

/**
 * Kiến trúc cụm (SVG): bạn/kubectl → Control plane (apiserver · etcd · scheduler · controller-manager) → các worker node
 * (kubelet · containerd · kube-proxy + Pod). opts: { hl: ['apiserver','etcd','scheduler','cm','kubelet','runtime','proxy','pod','kubectl'],
 * cp: 'kind-control-plane', nodes: ['kind-worker','kind-worker2'], pods: [2, 1], podTen: ['api', 'web'], h: 380, user: 'kubectl' }
 */
export function cluster(opts = {}) {
  const { hl = [], cp = '', nodes = ['worker-1', 'worker-2'], pods = [2, 1], podTen = [], user = 'kubectl', h = 380, w = 1110 } = opts;
  const Y = '#fff3c4', isH = (k) => hl.includes(k);
  const comp = (k, x, y, bw, bh, t, s, m = '#336791') =>
    `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="10" fill="${isH(k) ? Y : '#fff'}" stroke="${isH(k) ? '#c0392b' : m}" stroke-width="${isH(k) ? 3 : 2}"/>` +
    `<text x="${x + bw / 2}" y="${y + (s ? bh / 2 - 3 : bh / 2 + 6)}" text-anchor="middle" font-size="${vua(t, bw - 14, 18)}" font-weight="700" fill="${m}">${t}</text>` +
    (s ? `<text x="${x + bw / 2}" y="${y + bh / 2 + 17}" text-anchor="middle" font-size="${vua(s, bw - 14, 14, 0.5)}" fill="#555">${s}</text>` : '');
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">` +
    `<defs><marker id="k8a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  // người dùng
  s += `<rect x="0" y="40" width="118" height="96" rx="12" fill="${isH('kubectl') ? Y : '#fff7ef'}" stroke="#e08a1e" stroke-width="2"/>` + ic('term', { x: 43, y: 52, s: 32, m: '#b85a2b' }) +
    `<text x="59" y="114" text-anchor="middle" font-size="${vua(user, 106, 18)}" font-weight="700" fill="#b85a2b">${user}</text>`;
  // control plane
  const cx = 150, cw = 420, ch = h - 20;
  s += `<rect x="${cx}" y="8" width="${cw}" height="${ch}" rx="16" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>`;
  s += `<text x="${cx + 18}" y="38" font-size="20" font-weight="800" fill="#245077">CONTROL PLANE</text>`;
  if (cp) s += `<text x="${cx + cw - 16}" y="38" text-anchor="end" font-size="15" fill="#555">${cp}</text>`;
  const gy = (ch - 50) / 3, bh = gy - 24;
  s += comp('apiserver', cx + 16, 54, cw - 32, bh, 'kube-apiserver', 'the single front door (REST API)');
  s += comp('etcd', cx + 16, 54 + gy, (cw - 44) / 2, bh, 'etcd', 'key-value store of state', '#2f7d4f');
  s += comp('scheduler', cx + 28 + (cw - 44) / 2, 54 + gy, (cw - 44) / 2, bh, 'kube-scheduler', 'picks a node per Pod');
  s += comp('cm', cx + 16, 54 + 2 * gy, cw - 32, bh, 'kube-controller-manager', 'reconciliation loops');
  s += `<line x1="122" y1="88" x2="${cx + 12}" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#k8a)"/>`;
  // workers
  const wx = 610, ww = w - wx, nh = (h - 10 - (nodes.length - 1) * 14) / nodes.length;
  nodes.forEach((nm, k) => {
    const y = 8 + k * (nh + 14);
    s += `<rect x="${wx}" y="${y}" width="${ww}" height="${nh}" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>`;
    s += ic('server', { x: wx + 14, y: y + 10, s: 24, m: '#b85a2b' }) + `<text x="${wx + 46}" y="${y + 29}" font-size="18" font-weight="800" fill="#b85a2b">WORKER NODE</text>` +
      `<text x="${wx + ww - 14}" y="${y + 29}" text-anchor="end" font-size="15" fill="#555">${nm}</text>`;
    const pw = (ww - 28 - 16) / 3, py = y + 44, ph = Math.min(44, nh * 0.27);
    s += comp('kubelet', wx + 14, py, pw, ph, 'kubelet', '', '#b85a2b') + comp('runtime', wx + 22 + pw, py, pw, ph, 'containerd', '', '#b85a2b') + comp('proxy', wx + 30 + 2 * pw, py, pw, ph, 'kube-proxy', '', '#b85a2b');
    const np = pods[k] ?? 1, podY = py + ph + 12, podH = Math.min(58, y + nh - podY - 10);
    for (let j = 0; j < np; j++) {
      const px = wx + 14 + j * 150;
      s += `<rect x="${px}" y="${podY}" width="138" height="${podH}" rx="10" fill="${isH('pod') ? Y : '#f1f9f4'}" stroke="#2f7d4f" stroke-width="2"/>` +
        ic('pod', { x: px + 8, y: podY + podH / 2 - 13, s: 26, m: '#2f7d4f' }) +
        `<text x="${px + 40}" y="${podY + podH / 2 + 6}" font-size="17" font-weight="700" fill="#1f6b40">${podTen[j] ? `Pod ${podTen[j]}` : 'Pod'}</text>`;
    }
    s += `<line x1="${cx + cw}" y1="${54 + bh / 2}" x2="${wx - 4}" y2="${py + ph / 2}" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#k8a)"/>`;
  });
  s += `<line x1="${cx + 16 + (cw - 44) / 4}" y1="${54 + bh + 3}" x2="${cx + 16 + (cw - 44) / 4}" y2="${54 + gy - 3}" stroke="#2f7d4f" stroke-width="3" marker-end="url(#k8a)" marker-start="url(#k8a)"/>`;
  return s + '</svg>';
}

/** Khối YAML tô màu (Dark+). */
export const yml = (src, opts = {}) => sql(src, { lang: 'yaml', ...opts });
/** Lệnh kubectl + output thật trong một cửa sổ terminal (dòng lệnh bắt đầu "$ "). */
export const kc = (text, opts = {}) => psql(text, { title: 'terminal', ...opts });

/* ═════════════════════ THÊM cho Jenkins & GitLab CI ═════════════════════ */

/** Khối Jenkinsfile (Groovy) tô màu Dark+. opts như sql(): { sm, hl, fs, lh }. Cú pháp `${…}` thật ⇒ viết `\${…}` trong chuỗi JS. */
export const jf = (src, opts = {}) => sql(src, { lang: 'groovy', ...opts, dsl: true });
/* Từ khoá DSL declarative (pipeline/stage/steps/post…) — highlight.js 'groovy' không biết ⇒ tô như keyword khi đứng trước { hoặc (. */
const DSL = /\b(pipeline|agent|stages|stage|steps|post|environment|parameters|options|when|triggers|tools|parallel|matrix|axes|axis|excludes|exclude|always|success|failure|unstable|changed|fixed|regression|aborted|unsuccessful|cleanup|script|input|libraries|node|container|withCredentials|dir|timeout|retry|catchError|lock|kubernetes|docker|dockerfile)\b(?=\s*[{(])/g;
function dslHl(html) {
  let depth = 0;
  return html.split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith('<')) { if (part.startsWith('</')) depth--; else if (!part.endsWith('/>')) depth++; return part; }
    return depth === 0 ? part.replace(DSL, '<span class="hljs-keyword">$1</span>') : part;
  }).join('');
}

const ST = {
  ok: { f: '#e3f4e9', s: '#2f7d4f', c: '#1f6b40', g: '✓' }, fail: { f: '#fbe1de', s: '#c0392b', c: '#a52a1d', g: '✗' },
  unstable: { f: '#fff3c4', s: '#c9a227', c: '#8a6a00', g: '!' }, skip: { f: '#f0f0f0', s: '#a0a0a0', c: '#808080', g: '–' },
  run: { f: '#e4eef8', s: '#336791', c: '#245077', g: '▶' }, manual: { f: '#f3ecfa', s: '#7b4fa0', c: '#5e3a80', g: '⏸' },
  wait: { f: '#fff', s: '#b0b0b0', c: '#888', g: '…' },
};

/**
 * Stage View kiểu Jenkins (SVG). stages: ['Checkout', 'Install', 'Test'] ; builds: [{ n: '#14', st: ['ok','ok','fail'], t?: ['2s','31s','12s'], note? }]
 * Trạng thái: ok · fail · unstable · skip · run · manual · wait. opts: { w=1110, rh=54 (cao một hàng), fs=18, nw=120 (rộng cột số build) }
 */
export function stageView(stages, builds, opts = {}) {
  const { w = 1110, rh = 54, fs = 18, nw = 120, hh = 46 } = opts;
  const n = stages.length, cw = (w - nw) / n, h = hh + builds.length * (rh + 6) + 4;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`;
  stages.forEach((t, i) => {
    s += `<rect x="${nw + i * cw + 2}" y="2" width="${cw - 4}" height="${hh - 8}" rx="6" fill="#404040"/>` +
      `<text x="${nw + i * cw + cw / 2}" y="${hh / 2 + 3}" text-anchor="middle" font-size="${vua(t, cw - 16, fs)}" font-weight="700" fill="#fff">${xe(t)}</text>`;
  });
  builds.forEach((b, r) => {
    const y = hh + r * (rh + 6);
    s += `<rect x="2" y="${y}" width="${nw - 10}" height="${rh}" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.6"/>` +
      `<text x="${(nw - 8) / 2}" y="${y + rh / 2 + (b.note ? -2 : 6)}" text-anchor="middle" font-size="${vua(b.n, nw - 22, 19)}" font-weight="800" fill="#b85a2b">${xe(b.n)}</text>` +
      (b.note ? `<text x="${(nw - 8) / 2}" y="${y + rh / 2 + 16}" text-anchor="middle" font-size="${vua(b.note, nw - 20, 13, 0.5)}" fill="#666">${xe(b.note)}</text>` : '');
    (b.st || []).forEach((k, i) => {
      const c = ST[k] || ST.wait, x = nw + i * cw + 2, tt = b.t?.[i] ?? '';
      s += `<rect x="${x}" y="${y}" width="${cw - 4}" height="${rh}" rx="6" fill="${c.f}" stroke="${c.s}" stroke-width="1.8"${k === 'wait' ? ' stroke-dasharray="5 4"' : ''}/>` +
        `<text x="${x + (cw - 4) / 2}" y="${y + rh / 2 + 6}" text-anchor="middle" font-size="${vua(c.g + ' ' + tt, cw - 18, 18)}" font-weight="700" fill="${c.c}">${xe(c.g + (tt ? ' ' + tt : ''))}</text>`;
    });
  });
  return s + '</svg>';
}

/**
 * Đồ thị pipeline GitLab (SVG): cột = stage, mỗi job một viên thuốc có trạng thái.
 * cols: [{ t: 'test', jobs: [{ t: 'unit', st: 'ok' }, …] }] ; opts: { w=1110, jh=46, gap=12, needs: [['lint','build']] (vẽ cung DAG),
 * noi=true (nối các cột bằng đường mảnh như giao diện GitLab khi không có needs), fs=18 }
 */
export function glPipe(cols, opts = {}) {
  const { w = 1110, jh = 46, gap = 12, needs = [], noi = !needs.length, fs = 18, hh = 40 } = opts;
  const n = cols.length, sp = 56, cw = (w - sp * (n - 1)) / n;
  const maxJ = Math.max(...cols.map((c0) => c0.jobs.length)), h = opts.h ?? hh + 8 + maxJ * (jh + gap);
  const pos = {};
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">` +
    `<defs><marker id="glm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#7b4fa0"/></marker></defs>`;
  cols.forEach((c0, i) => {
    const x = i * (cw + sp);
    s += `<text x="${x + 6}" y="${hh - 14}" font-size="${vua(c0.t, cw - 10, 19)}" font-weight="800" fill="#404040" letter-spacing=".4">${xe(c0.t)}</text>`;
    c0.jobs.forEach((j, k) => { j._p = { x, y: hh + 4 + k * (jh + gap), i, k }; pos[j.t] ??= j._p; });  // tên trùng (cùng job ở 2 pipeline) vẫn vẽ đủ; needs nối tới job ĐẦU TIÊN mang tên đó
  });
  if (noi) cols.forEach((c0, i) => {
    if (i === n - 1) return;
    const x1 = i * (cw + sp) + cw, x2 = (i + 1) * (cw + sp), y1 = hh + 4 + jh / 2;
    c0.jobs.forEach((_, k) => { const y = hh + 4 + k * (jh + gap) + jh / 2; s += `<path d="M${x1},${y} H${x1 + sp / 2} V${y1}" fill="none" stroke="#b5b5b5" stroke-width="2"/>`; });
    cols[i + 1].jobs.forEach((_, k) => { const y = hh + 4 + k * (jh + gap) + jh / 2; s += `<path d="M${x1 + sp / 2},${y1} V${y} H${x2}" fill="none" stroke="#b5b5b5" stroke-width="2"/>`; });
  });
  for (const [a, b] of needs) {
    const A = pos[a], B2 = pos[b];
    if (!A || !B2) throw new Error(`glPipe(): needs không khớp job "${a}" → "${b}"`);
    const x1 = A.x + cw, y1 = A.y + jh / 2, x2 = B2.x - 3, y2 = B2.y + jh / 2;
    s += `<path d="M${x1},${y1} C${x1 + 30},${y1} ${x2 - 30},${y2} ${x2},${y2}" fill="none" stroke="#7b4fa0" stroke-width="2.4" marker-end="url(#glm)"/>`;
  }
  cols.forEach((c0) => c0.jobs.forEach((j) => {
    const { x, y } = j._p, c = ST[j.st] || ST.wait;
    s += `<rect x="${x}" y="${y}" width="${cw}" height="${jh}" rx="${jh / 2}" fill="#fff" stroke="${c.s}" stroke-width="2"${j.st === 'wait' ? ' stroke-dasharray="5 4"' : ''}/>` +
      `<circle cx="${x + jh / 2}" cy="${y + jh / 2}" r="${jh / 2 - 9}" fill="${c.f}" stroke="${c.s}" stroke-width="2"/>` +
      `<text x="${x + jh / 2}" y="${y + jh / 2 + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="${c.c}">${c.g}</text>` +
      `<text x="${x + jh - 2}" y="${y + jh / 2 + 6}" font-size="${vua(j.t, cw - jh - 10, fs)}" font-weight="700" fill="#333">${xe(j.t)}</text>`;
  }));
  return s + '</svg>';
}
