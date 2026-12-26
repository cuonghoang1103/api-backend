/**
 * DBI202 · tiện ích cho các phần viết tay có câu SQL chạy thật (coBan.mjs, songSong.mjs, sangPostgres.mjs) — 26/12/2026.
 *   pg(en, id, src)  khối PostgreSQL + kết quả thật lấy từ _ketQuaPg.mjs theo id ("<nhóm>/<tên>"; mỗi nhóm là một CSDL riêng, chạy theo thứ tự).
 *   ms(en, src)      khối SQL Server: chỉ cú pháp, KHÔNG chạy trên máy soạn bài.
 *   kq(id)           chỉ in kết quả (kết quả hai phiên / terminal chép tay, khoá bắt đầu bằng "tay/").
 * Trong SQL, chú thích viết "-- English ||| Tiếng Việt": mỗi ngôn ngữ chỉ thấy vế của mình.
 * Tạo lại _ketQuaPg.mjs: node scripts/dbi202-chay-pg.mjs --port 55xx   (cụm Postgres tạm, không dùng cổng 5432)
 */
import { sql, out, esc } from '../../courses/spring-boot/_chung.mjs';
import KQ from './_ketQuaPg.mjs';

export const mot = (en, src) => src.replace(/^\n/, '').replace(/(--|#) (.*?) \|\|\| (.*)$/gm, (_, d, e, v) => `${d} ${en ? e : v}`);
export const kq = (id) => {
  if (KQ[id] === undefined && !globalThis.__PG_GHI) throw new Error(`thiếu kết quả ${id}`);
  return out(KQ[id] ?? '');
};
export const pg = (en, id, src) => {
  if (en) globalThis.__PG_GHI?.push([id, mot(true, src)]);
  return sql(mot(en, src).trimEnd()) + '\n' + kq(id);
};
export const ms = (en, src) => sql(mot(en, src).trimEnd());
export const ma = (en, lang, src) => `<pre><code class="language-${lang}">${esc(mot(en, src).trimEnd())}</code></pre>`;
export const mo = (ten, than) => `<details><summary>${ten}</summary>\n${than}\n</details>`;
export const bang = (dau, hang) => `<table><thead><tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>\n${hang.map((h) => `<tr>${h.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}\n</tbody></table>`;
/** Dựng cặp { en, vi } từ một hàm viết chung hai thứ tiếng. */
export const cap = (f) => {
  const g = (en) => f(en, (e, v) => (en ? e : v));
  return { en: g(true), vi: g(false) };
};
export const bai = (slug, chu) => `<a href="/courses/introduction-to-databases/learn?lessonSlug=${slug}">${chu}</a>`;
export const lpg = (slug, chu) => `<a href="/courses/postgresql/learn?lessonSlug=${slug}">${chu}</a>`;
export const lsb = (slug, chu) => `<a href="/courses/spring-boot/learn?lessonSlug=${slug}">${chu}</a>`;
export const ghiChu = (t) => `<p><em>${t(
  'Every PostgreSQL block on this page was run on PostgreSQL 18.4 on 26 December 2026, and the output is copied as it came. The SQL Server blocks here show syntax only: they were not run on the machine that prepared this part, so run them yourself on your SQL Server.',
  'Mọi khối PostgreSQL trong phần này đã chạy thật trên PostgreSQL 18.4 ngày 26/12/2026, kết quả chép nguyên. Các khối SQL Server ở đây chỉ là cú pháp: máy soạn phần này không có SQL Server nên chưa chạy, bạn hãy tự chạy trên máy mình.')}</em></p>`;
