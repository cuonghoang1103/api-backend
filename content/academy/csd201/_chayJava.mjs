/**
 * CSD201 · tiện ích cho phần đọc viết tay của các bài cốt lõi (coBan1.mjs, coBan2.mjs, coBan3.mjs) — 27/12/2026.
 *   jv(en, id)   khối Java lấy từ _java1.mjs / _java2.mjs theo khoá, kèm kết quả THẬT từ _ketQuaJava.mjs.
 *   kq(id)       chỉ in kết quả.
 * Trong mã Java, chú thích viết "// English ||| Tiếng Việt": mỗi ngôn ngữ chỉ thấy vế của mình.
 * Tạo lại kết quả: node scripts/csd201-chay-java.mjs   (so thôi, không ghi: thêm --kiem)
 */
import { java, out, esc } from '../../courses/spring-boot/_chung.mjs';
import J1 from './_java1.mjs';
import J2 from './_java2.mjs';
import KQ from './_ketQuaJava.mjs';

const J = { ...J1, ...J2 };
const mot = (en, src) => src.replace(/^\n/, '').replace(/\/\/ (.*?) \|\|\| (.*)$/gm, (_, e, v) => `// ${en ? e : v}`);
export const kq = (id) => { if (KQ[id] === undefined) throw new Error(`thiếu kết quả ${id}`); return out(KQ[id]); };
export const ma = (en, id) => { if (!J[id]) throw new Error(`thiếu mã ${id}`); return java(mot(en, J[id]).trimEnd()); };
export const jv = (en, id) => `${ma(en, id)}\n${kq(id)}`;
/** Đoạn mã ngắn trong câu; tự thoát dấu < > &. */
export const c = (s) => `<code>${esc(s)}</code>`;
export const mo = (ten, than) => `<details><summary>${ten}</summary>\n${than}\n</details>`;
export const bang = (dau, hang) => `<table><thead><tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>\n${hang.map((h) => `<tr>${h.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}\n</tbody></table>`;
export const ul = (...d) => `<ul>\n${d.map((x) => `<li>${x}</li>`).join('\n')}\n</ul>`;
export const ol = (...d) => `<ol>\n${d.map((x) => `<li>${x}</li>`).join('\n')}\n</ol>`;
export const p = (x) => `<p>${x}</p>`;
/** Dựng { en, vi } × { dau, than } từ một hàm viết chung hai thứ tiếng: dau = mục tiêu (ngay sau câu mở bài), than = phần đọc chính. */
export const cap = (f) => { const g = (en) => f(en, (e, v) => (en ? e : v)); return { en: g(true), vi: g(false) }; };
export const bai = (slug, chu) => `<a href="/courses/data-structures-and-algorithms/learn?lessonSlug=${slug}">${chu}</a>`;
export const goi = (t, x) => mo(t('Hint', 'Gợi ý'), p(x));
export const giai = (t, x) => mo(t('Answer', 'Lời giải'), x);
export const mucTieu = (t, ...d) => `<h3>${t('Goals', 'Mục tiêu')}</h3>\n${ul(...d)}`;
export const chiPhi = (t, hang) => bang([t('Operation', 'Thao tác'), t('Best', 'Tốt nhất'), t('Average', 'Trung bình'), t('Worst', 'Xấu nhất'), t('Why', 'Vì sao')], hang);
export const ghiChu = (t) => p(`<em>${t(
  'Every program on this page was compiled with <code>javac --release 8</code> (Java 8 syntax) and really run on OpenJDK 21.0.9 on 27 December 2026. The output is copied as it came. On another JDK the wording of an error can differ a little.',
  'Mọi chương trình ở phần này đều được biên dịch bằng <code>javac --release 8</code> (cú pháp Java 8) và chạy thật trên OpenJDK 21.0.9 ngày 27/12/2026. Kết quả được chép nguyên. Với JDK khác, câu chữ của thông báo lỗi có thể khác đôi chút.')}</em>`);
