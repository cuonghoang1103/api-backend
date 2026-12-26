/**
 * Khung chung cho phần "làm từng bước" của các bài thực hành FER202 và các bài nền WED201c (26/12/2026).
 * Một bài = { de, buoc, kq, loi, kiem, tu }: đề yêu cầu gì, từng bước, kết quả, lỗi hay gặp, tự kiểm, tự làm.
 * Cặp [en, vi] thành hai khối ml-en/ml-vi; chuỗi thường (mã, kết quả chạy) hiện chung cho cả hai thứ tiếng.
 */
import { bi } from './_slides.mjs';
import { esc, js, bash, props, out } from '../../courses/spring-boot/_chung.mjs';

export { js, bash, props, out };

const goi = (x) => (Array.isArray(x) ? bi(x[0], x[1]) : x);
const cat = (s) => s.replace(/^\n/, '').replace(/\s+$/, '');

/** HTML: tô tên thẻ và chú thích. */
export const html = (src) => `<pre><code class="language-html">${esc(cat(src))
  .replace(/&lt;!--[\s\S]*?--&gt;/g, (m) => `<span class="tok-comment">${m}</span>`)
  .replace(/(&lt;\/?)([a-z][\w-]*)/g, '$1<span class="tok-keyword">$2</span>')}</code></pre>`;
/** CSS: tô chú thích và tên thuộc tính. */
export const css = (src) => `<pre><code class="language-css">${esc(cat(src))
  .replace(/\/\*[\s\S]*?\*\//g, (m) => `<span class="tok-comment">${m}</span>`)
  .replace(/^(\s+)([a-z-]+)(:)/gm, '$1<span class="tok-function">$2</span>$3')}</code></pre>`;
export const json = (src) => `<pre><code class="language-json">${esc(cat(src))}</code></pre>`;

/** Tên file đứng ngay trên khối mã. */
export const tep = (ten, ma) => `<p><strong>📄 <code>${ten}</code></strong></p>\n${ma}`;
/** Mọi file của một dự án mẫu, đúng thứ tự khai báo. */
export const cacTep = (duAn, bo = []) => Object.entries(duAn).filter(([f]) => !bo.includes(f))
  .map(([f, ma]) => tep('src/' + f, js(ma))).join('\n');

const DAU = {
  de: ['What the task asks', 'Đề yêu cầu gì'],
  buoc: ['Step by step', 'Làm từng bước'],
  kq: ['What you should see', 'Kết quả bạn phải thấy'],
  loi: ['Common errors', 'Lỗi hay gặp'],
  kiem: ['Check yourself', 'Tự kiểm mình đã đúng chưa'],
  tu: ['Do it yourself', 'Tự làm'],
};
const h = (k) => bi(`<h3>${DAU[k][0]}</h3>`, `<h3>${DAU[k][1]}</h3>`);
const nhieu = (ds) => ds.map(goi).join('\n');

/** loi: [dấu hiệu, nguyên nhân EN, nguyên nhân VI]; dấu hiệu là chuỗi chung hoặc [en, vi]. */
function bangLoi(ds) {
  const bang = (i) => `<table><thead><tr><th>${i ? 'Bạn thấy' : 'You see'}</th><th>${i ? 'Vì sao và cách sửa' : 'Why, and the fix'}</th></tr></thead><tbody>${
    ds.map(([d, en, vi]) => `<tr><td>${Array.isArray(d) ? d[i] : d}</td><td>${i ? vi : en}</td></tr>`).join('')}</tbody></table>`;
  return bi(bang(0), bang(1));
}
const muc = (ds) => bi(`<ul>${ds.map((x) => `<li>${x[0]}</li>`).join('')}</ul>`, `<ul>${ds.map((x) => `<li>${x[1]}</li>`).join('')}</ul>`);
/** tu: [đề EN, gợi ý EN, đề VI, gợi ý VI] */
function tuLam(ds) {
  const ve = (a, b, nhan) => ds.map((x) => `<li>${x[a]}<details><summary>${nhan}</summary><p>${x[b]}</p></details></li>`).join('');
  return bi(`<ol>${ve(0, 1, 'Hint')}</ol>`, `<ol>${ve(2, 3, 'Gợi ý')}</ol>`);
}

export function dung({ mo, de, buoc, kq, loi, kiem, tu }) {
  return [
    mo ? nhieu(mo) : '',
    de ? h('de') + '\n' + muc(de) : '',
    buoc ? h('buoc') + '\n' + nhieu(buoc) : '',
    kq ? h('kq') + '\n' + nhieu(kq) : '',
    loi ? h('loi') + '\n' + bangLoi(loi) : '',
    kiem ? h('kiem') + '\n' + muc(kiem) : '',
    tu ? h('tu') + '\n' + tuLam(tu) : '',
  ].filter(Boolean).join('\n');
}

/** Nối phần bổ sung vào cuối bài có slug tương ứng; slug lạ thì báo lỗi ngay lúc nạp. */
export function boSung(sections, them) {
  const con = new Set(Object.keys(them));
  for (const s of sections) {
    for (const l of s.lessons ?? []) {
      if (!con.delete(l.slug)) continue;
      l.content = `${l.content.trimEnd()}\n${them[l.slug]}\n`;
    }
  }
  if (con.size) throw new Error(`boSung: không thấy bài ${[...con].join(', ')}`);
  return sections;
}
