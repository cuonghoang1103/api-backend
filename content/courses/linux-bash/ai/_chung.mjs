/**
 * linux-bash/ai/_chung.mjs — bộ dựng bài cho Chương 18 (23/12/2026). Tệp "_" ⇒ bộ nạp khoá bỏ qua.
 *
 * KHÔNG CÓ OUTPUT VIẾT TAY: mọi khối `chay('id')` lấy lệnh ở _viec.mjs, được _chay.mjs chạy bằng bash thật trong một thư mục tạm rồi ghi vào
 * _ket-qua.json (kèm băm của lệnh). Sửa lệnh mà chưa chạy lại ⇒ nạp khoá ném lỗi. Chạy lại: node content/courses/linux-bash/ai/_chay.mjs
 * Chữ viết một lần cho hai thứ tiếng: L: (t, en) => `…${t('EN', 'VI')}…`.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { labEmbed } from '../../../_labs.mjs';
import { GIANG } from '../giang/index.mjs';
import { VIEC } from './_viec.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const bam = (v) => crypto.createHash('sha1').update(JSON.stringify([v.chuanBi ?? '', v.lenh, v.go ?? ''])).digest('hex').slice(0, 12);
const TEP = new URL('./_ket-qua.json', import.meta.url);
const KQ = fs.existsSync(TEP) ? JSON.parse(fs.readFileSync(TEP, 'utf8')) : {};

export const ma = (src, lang = 'bash') => `<pre><code class="language-${lang}">${esc(String(src).replace(/^\n/, '').trimEnd())}</code></pre>`;
export const ra = (s) => `<div class="out">${esc(s)}</div>`;
/** Lệnh + kết quả thật. `chi: 'lenh' | 'ra'` để chỉ hiện một nửa. */
export function chay(id, chi) {
  const v = VIEC[id]; const k = KQ[id];
  if (!v) throw new Error(`Chương 18: không có việc ${id}`);
  if (!process.env.AI_CHAY && (!k || k.bam !== bam(v))) throw new Error(`Chương 18: ${id} chưa chạy hoặc đã cũ — node content/courses/linux-bash/ai/_chay.mjs`);
  return `${chi === 'ra' ? '' : ma(v.hien ?? v.lenh)}${chi === 'lenh' ? '' : `\n${ra(k?.ra ?? '')}`}`;
}
export const bang = (dau, hang) => `<table>\n<tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr>\n${hang.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}\n</table>`;
export const cl = (loai, html) => `<div class="callout${loai ? ` ${loai}` : ''}">${html}</div>`;
export const bay = (ten, html) => `<div class="pitfall co-tieu-de"><strong>${ten}</strong> ${html}</div>`;
export const dong = (...b) => `<div class="lz-flow">\n${b.map(([a, c], i) => `  <div class="lz-step"><div class="lz-k">${i + 1}</div><div class="lz-t">${a}</div><div class="lz-d">${c}</div></div>`).join('\n')}\n</div>`;
export const kv = (ds) => `<div class="kv-grid">\n${ds.map(([k, v]) => `  <div class="kv"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('\n')}\n</div>`;
export const the = (url, ico, ten, phu) => `<a class="link-card" href="${url}"${/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : ''}>\n  <span class="lc-ico">${ico}</span>\n  <span class="lc-body"><span class="lc-title">${ten}</span><span class="lc-sub">${phu}</span></span>\n</a>`;
/** Link sang bài khác của khoá. */
export const b = (slug, chu) => `<a href="/courses/linux-bash/learn?lessonSlug=${slug}">${chu}</a>`;
export const moPhong = (en, sim, preset, cEn, cVi) => labEmbed('dev-lab', sim, preset, en ? 'en' : 'vi', en ? cEn : cVi);
export const tuKiem = (t, cau) => `<h3>${t('Check yourself', 'Tự kiểm')}</h3>\n${cau.map(([h, d]) => `<details><summary>${h}</summary>\n<p>${d}</p>\n</details>`).join('\n')}`;
export const thucHanh = (t, phut, html) => `<h3>🧪 ${t(`Practice (${phut} min)`, `Thực hành (${phut} phút)`)}</h3>\n<div class="callout ok">${html}</div>`;
export const thuatNgu = (t, ds) => `<h3>🗂 ${t('Key terms', 'Thuật ngữ trong bài')}</h3>\n${kv(ds)}`;
export const tomTat = (t, ds) => `<h3>📌 ${t('Summary', 'Tóm tắt')}</h3>\n<ul>\n${ds.map((x) => `<li>${x}</li>`).join('\n')}\n</ul>`;

export function bai({ so, slug, type = 'LESSON', ten, moTa, mat, L, ...them }) {
  const khoi = (en) => { const t = (a, v) => (en ? a : v); return `<div class="ml-${en ? 'en' : 'vi'}">\n<span class="eyebrow">${mat ? t(...mat) : t(`Chapter 18 · Lesson ${so}`, `Chương 18 · Bài ${so}`)}</span>\n${L(t, en).trim()}\n</div>`; };
  return { title: `${so} — ${ten[0]}|||${so} — ${ten[1]}`, slug, type, isFreePreview: true, description: moTa, content: `${GIANG[slug] ?? ''}\n${khoi(true)}\n\n${khoi(false)}\n`, ...them };
}
