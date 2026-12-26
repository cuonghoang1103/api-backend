/**
 * PRF192 · tiện ích cho phần đọc viết tay có mã C chạy thật (docThem-*.mjs) — 27/12/2026.
 *   bai(f)  f(x, t) trả { mt, than }: khối "mục tiêu" và phần đọc; dựng sẵn hai thứ tiếng thành { mt: {en,vi}, than: {en,vi} }.
 *   x.run(id, src, o)   chương trình biên dịch sạch (-std=c11 -Wall -Wextra) + kết quả thật
 *   x.err(id, src, o)   mã có lỗi/cảnh báo: in nguyên lời trình biên dịch; o.chay = chạy luôn chương trình
 *   x.san(id, src, o)   chạy với -fsanitize=address,undefined; chỉ giữ các dòng chính của báo cáo
 *   x.sh(id, files, cmds) nhiều tệp + lệnh gõ ở terminal
 *   o.nhap = ['…']      các dòng người dùng gõ, hiện bằng chữ đậm trong kết quả
 * Chú thích trong mã viết "// English ||| Tiếng Việt": mỗi ngôn ngữ chỉ thấy vế của mình.
 * Tạo lại _ketQuaC.mjs: node scripts/prf192-chay-c.mjs --out <thư mục tạm>
 */
import KQ from './_ketQuaC.mjs';

export const R = String.raw;
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/`/g, '&#96;');
const mot = (en, src) => src.replace(/^\n/, '').trimEnd().replace(/(\/\/|#) (.*?) \|\|\| (.*)$/gm, (_, d, e, v) => `${d} ${en ? e : v}`);

const KW = new Set('break case const continue default do else enum extern for goto if register return sizeof static struct switch typedef union volatile while'.split(' '));
const TY = new Set('char double float int long short signed unsigned void FILE size_t time_t'.split(' '));
export const toMau = (src) => src.replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(^[ \t]*#[ \t]*\w+)|(\b\d[\w.]*)|([A-Za-z_]\w*)(?=(\s*\()?)|([\s\S])/gm, (_, cm, st, pp, num, w, goi, o) => {
  const s = (c, v) => `<span class="tok-${c}">${esc(v)}</span>`;
  if (cm) return s('comment', cm);
  if (st) return s('string', st);
  if (pp) return s('keyword', pp);
  if (num) return s('number', num);
  if (w) return KW.has(w) ? s('keyword', w) : TY.has(w) ? s('type', w) : goi ? s('function', w) : w;
  return esc(o);
});
/** Dấu tab nhảy tới cột bội số của 8, như trên terminal. */
const gianTab = (l) => { let r = ''; for (const k of l) r += k === '\t' ? ' '.repeat(8 - (r.replace(/[⟦⟧]/g, '').length % 8)) : k; return r; };
const khoiC = (src) => `<pre><code class="language-c">${toMau(src)}</code></pre>`;
const khoi = (src) => `<pre><code class="language-text">${esc(src)}</code></pre>`;

/** `mã` → <code>, **đậm** → <strong>; phần còn lại là HTML. */
export const md = (s) => {
  const ma = []; // cất `code` trước để **đậm** có thể bao quanh nó
  return s.replace(/`([^`]+)`/g, (_, c) => `@@${ma.push(`<code>${esc(c)}</code>`) - 1}@@`)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/ & /g, ' &amp; ').replace(/ < /g, ' &lt; ').replace(/ > /g, ' &gt; ')
    .replace(/@@(\d+)@@/g, (_, i) => ma[i]);
};

const NHAN = {
  mt: ['After this lesson you can', 'Học xong bài này bạn làm được'],
  loi: ['Common mistakes', 'Lỗi hay gặp'],
  bt: ['Exercises', 'Bài tập'],
  goiY: ['Hint', 'Gợi ý'],
  giai: ['Short solution', 'Lời giải ngắn'],
  ra: ['Output:', 'Kết quả:'],
  dich: ['Compiler says:', 'Trình biên dịch báo:'],
  san: ['Output with the sanitizer (main lines):', 'Kết quả khi bật sanitizer (các dòng chính):'],
};

function dung(en, f) {
  const t = (e, v) => md(en ? e : v);
  const c = (p) => (Array.isArray(p) ? t(p[0], p[1]) : md(String(p)));
  const n = (k) => NHAN[k][en ? 0 : 1];
  const lay = (id) => {
    if (KQ[id] === undefined && !globalThis.__C_GHI) throw new Error(`thiếu kết quả ${id}`);
    return KQ[id] ?? '';
  };
  const ghi = (id, x) => { if (en) globalThis.__C_GHI?.push({ id, ...x }); };
  // CSS .out không giữ xuống dòng/dấu cách liền nhau, nên đổi thành <br> và &nbsp;
  const hop = (nhan, chu) => `<div class="out"><b>${nhan}</b><br>${esc(chu.split('\n').map(gianTab).join('\n'))
    .replace(/⟦(.*?)⟧/g, '<b>$1</b>')
    .replace(/⟪sig (\d+) (.*?)⟫/g, (_, so, ten) => t(`(the system stopped the program: signal ${so}, ${ten})`, `(hệ điều hành dừng chương trình: tín hiệu ${so}, ${ten})`))
    .replace(/⟪exit (\d+)⟫/g, (_, so) => t(`(the program ended with code ${so})`, `(chương trình kết thúc với mã ${so})`))
    .replace(/⟪cat⟫/g, t('… (it never ends; I stopped it by hand, Ctrl + C)', '… (chạy mãi không dừng; phải tự dừng bằng Ctrl + C)'))
    .replace(/^ +/gm, (m) => '&nbsp;'.repeat(m.length)).replace(/ {2,}/g, (m) => '&nbsp;'.repeat(m.length - 1) + ' ')
    .replace(/\n/g, '<br>')}</div>`;
  const x = {
    en, t, c,
    h: (e, v) => `<h3>${t(e, v)}</h3>`,
    p: (e, v) => `<p>${t(e, v)}</p>`,
    ul: (...a) => `<ul>\n${a.map((i) => `<li>${c(i)}</li>`).join('\n')}\n</ul>`,
    ol: (...a) => `<ol>\n${a.map((i) => `<li>${c(i)}</li>`).join('\n')}\n</ol>`,
    tb: (dau, hang) => `<table><thead><tr>${dau.map((i) => `<th>${c(i)}</th>`).join('')}</tr></thead><tbody>\n${hang.map((h) => `<tr>${h.map((i) => `<td>${c(i)}</td>`).join('')}</tr>`).join('\n')}\n</tbody></table>`,
    nho: (e, v) => `<div class="callout">${t(e, v)}</div>`,
    mt: (...a) => `<h3>${n('mt')}</h3>\n${x.ul(...a)}`,
    loi: () => `<h3>${n('loi')}</h3>`,
    may: (e = '', v = '') => `<p><em>${t(
      `Every program in this part was compiled with Apple clang 21.0.0 on macOS (arm64), flags \`-std=c11 -Wall -Wextra\`, and run on 27/12/2026. Outputs are copied as they came; what you type is in bold. Nothing here was run on Windows, Dev-C++ or MinGW: the wording of messages there can differ.${e ? ' ' + e : ''}`,
      `Mọi chương trình trong phần này được biên dịch bằng Apple clang 21.0.0 trên macOS (arm64), cờ \`-std=c11 -Wall -Wextra\`, và chạy ngày 27/12/2026. Kết quả chép nguyên; chữ bạn gõ vào được in đậm. Chưa chạy thử trên Windows, Dev-C++ hay MinGW: câu báo lỗi ở đó có thể khác.${v ? ' ' + v : ''}`)}</em></p>`,
    /** ghi chú cho bài về bộ nhớ: có chạy thêm sanitizer */
    mayS: (e = '', v = '') => x.may(`The programs with a normal output were also built with \`-fsanitize=address,undefined\` and gave no report.${e ? ' ' + e : ''}`, `Các chương trình cho kết quả bình thường còn được dịch thêm với \`-fsanitize=address,undefined\` và không bị báo lỗi nào.${v ? ' ' + v : ''}`),
    run: (id, src, o = {}) => { ghi(id, { kieu: 'run', src: mot(true, src), o }); return `${khoiC(mot(en, src))}\n${hop(n('ra'), lay(id))}`; },
    err: (id, src, o = {}) => {
      ghi(id, { kieu: 'err', src: mot(true, src), o });
      return `${khoiC(mot(en, src))}\n${hop(n('dich'), lay(id))}${o.chay ? `\n${hop(n('ra'), lay(`${id}#chay`))}` : ''}`;
    },
    san: (id, src, o = {}) => { ghi(id, { kieu: 'san', src: mot(true, src), o }); return `${khoiC(mot(en, src))}\n${hop(n('san'), lay(id))}`; },
    sh: (id, files, cmds, o = {}) => {
      ghi(id, { kieu: 'sh', files: Object.fromEntries(Object.entries(files).map(([k, v]) => [k, mot(true, v)])), cmds, o });
      return `${Object.entries(files).map(([k, v]) => `<p><code>${k}</code></p>\n${/\.[ch]$/.test(k) ? khoiC(mot(en, v)) : khoi(mot(en, v))}`).join('\n')}\n${khoi(lay(id))}`;
    },
    bt: (...a) => `<h3>${n('bt')}</h3>\n<ol>\n${a.map(({ q, g, s }) => `<li>${c(q)}${g ? `\n<details><summary>${n('goiY')}</summary>\n<p>${c(g)}</p>\n</details>` : ''}${s ? `\n<details><summary>${n('giai')}</summary>\n${Array.isArray(s) ? `<p>${c(s)}</p>` : s}\n</details>` : ''}</li>`).join('\n')}\n</ol>`,
  };
  return f(x, t);
}
export const bai = (f) => {
  const e = dung(true, f); const v = dung(false, f);
  return { mt: { en: e.mt, vi: v.mt }, than: { en: e.than, vi: v.than } };
};
