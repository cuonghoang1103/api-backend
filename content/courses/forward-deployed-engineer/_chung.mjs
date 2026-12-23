/**
 * Khoá Forward Deployed Engineer (fde-*), 23/12/2026 — tiện ích chung. Kế hoạch: 13 chương, xem ./_HOP-DONG.md.
 * Mỗi bài là một hàm L(t, en) trả HTML; t(EN, VI) chọn chữ theo ngôn ngữ nên hai bản luôn cùng khung.
 * Mọi con số về Cò Trắng lấy từ ./_ma.mjs (kết quả chạy thật). Mọi con số thị trường có link nguồn và ngày xem.
 */
export { esc, bash, Q, bang, cs, ac, ng, cl, phongVan, thuatNgu, tomTat } from '../agile-teamwork/_chung.mjs';
export { sql } from '../spring-boot/_chung.mjs';
import { esc, cs } from '../agile-teamwork/_chung.mjs';
import { SO } from './_so.mjs';
import { GIANG } from './giang/index.mjs';

/** Con số trong bài viết {{ten}}, giá trị lấy từ _so.mjs (tính từ dữ liệu). VI: 1.296 và 36,8; EN: 1,296 và 36.8. */
const dinhDang = (v, en, k) => (typeof v !== 'number' ? v : v.toLocaleString(en ? 'en-US' : 'de-DE', k.startsWith('kp_') ? { minimumFractionDigits: 2 } : { maximumFractionDigits: 1 }));
export const thaySo = (s, en) => s.replace(/\{\{([a-z0-9_]+)\}\}/g, (_, k) => { if (!(k in SO)) throw new Error(`Không có con số ${k}`); return dinhDang(SO[k], en, k); });
export const haiNgon = (s) => (s.includes('|||') ? s.split('|||').map((x, i) => thaySo(x, i === 0)).join('|||') : thaySo(s, true));
const caCay = (o) => (typeof o === 'string' ? haiNgon(o) : Array.isArray(o) ? o.map(caCay) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, caCay(v)])) : o);

/** Liên kết bài trong khoá này. */
export const fd = (slug, chu) => cs('forward-deployed-engineer', slug, chu);
/** Liên kết cả khoá khác. */
export const kh = (slug, chu) => `<a href="/courses/${slug}">${chu}</a>`;
export const TAI = '/tai-lieu/fde-co-trang-v1.zip';

export const py = (ma) => `<pre><code class="language-python">${esc(ma)}</code></pre>`;
export const chu = (ma) => `<pre><code class="language-text">${esc(ma)}</code></pre>`;
export const ma = (ngon, s) => `<pre><code class="language-${ngon}">${esc(s)}</code></pre>`;
/** Kết quả chạy thật. */
export const ra = (s) => `<div class="out"><pre>${esc(s)}</pre></div>`;
export const ve = (ma) => `<pre><code class="language-mermaid">${esc(ma.trim())}</code></pre>`;
/** Đáp án mở ra xem. */
export const da = (nhan, html) => `<details><summary>${nhan}</summary><div class="dap-an">${html}</div></details>`;
export const bay = (ten, html) => `<div class="pitfall co-tieu-de"><p><strong>${ten}</strong> ${html}</p></div>`;
/** Bảng câu tiếng Anh dùng khi làm việc: [[câu EN, nghĩa VI, lúc nào dùng (EN), lúc nào dùng (VI)]…]. */
export const cauAnh = (ds, en) => `
<h3>🗣 ${en ? 'Say it in English' : 'Nói bằng tiếng Anh'}</h3>
<div class="table-wrap"><table><thead><tr><th>${en ? 'Sentence' : 'Câu'}</th><th>${en ? 'When you use it' : 'Nghĩa và lúc dùng'}</th></tr></thead><tbody>
${ds.map(([c, vi, khiEn, khiVi]) => `<tr><td>${c}</td><td>${en ? khiEn : `${vi} <br><span class="ghi-chu">${khiVi}</span>`}</td></tr>`).join('\n')}
</tbody></table></div>`;
/** Khối bài tập: đề, cách biết đã xong, đáp án. */
export const tap = (en, tieuDe, phut, de, xong, dapAn) => `
<div class="callout ok"><h3>🧪 ${en ? 'Practice' : 'Thực hành'} (${phut} ${en ? 'minutes' : 'phút'}): ${tieuDe}</h3>
${de}
<p><strong>${en ? 'Done when' : 'Đạt khi'}:</strong> ${xong}</p>
</div>
${dapAn ? da(en ? 'One good answer' : 'Một đáp án tốt', dapAn) : ''}`;

/** Dựng một bài: so = '1.2' hoặc null (bài mở đầu). Bài đã có slide thì phần học theo slide (giang/, sinh từ scripts/slides-src/fde-*.mjs) đứng trước bài đọc. */
export const bai = ({ slug, chuong, so, en, vi, moTa, type = 'LESSON', L }) => {
  const mot = (e) => `
<div class="${e ? 'ml-en' : 'ml-vi'}">
<span class="eyebrow">${chuong === 0 ? (e ? 'Section 0' : 'Mục 0') : `${e ? 'Chapter' : 'Chương'} ${chuong}`}${so ? ` · ${e ? 'Lesson' : 'Bài'} ${so}` : ''}</span>
<h2>${e ? en : vi}</h2>
${thaySo(L((a, b) => (e ? a : b), e), e)}
</div>
`;
  return { title: `${so ? `${so} — ` : ''}${en}|||${so ? `${so} — ` : ''}${vi}`, slug, type, isFreePreview: true, description: haiNgon(moTa), content: (GIANG[slug] ?? '') + mot(true) + mot(false) };
};
/** them(t, en): phần chữ đứng sau lời mở, ví dụ kịch bản phỏng vấn thử ở bài cuối khoá. */
export const quiz = ({ slug, chuong, ten: [en, vi], moTa, giay = 900, cau, them }) => ({
  content: ['en', 'vi'].map((n) => `
<div class="ml-${n}">
<span class="eyebrow">${chuong === 0 ? (n === 'en' ? 'Section 0' : 'Mục 0') : `${n === 'en' ? 'Chapter' : 'Chương'} ${chuong}`} · ${n === 'en' ? 'Quiz' : 'Kiểm tra'}</span>
<h2>${n === 'en' ? 'What would you do?' : 'Bạn sẽ làm gì?'}</h2>
<p class="lead">${moTa.split('|||')[n === 'en' ? 0 : 1]} ${n === 'en' ? 'Read the explanation even when you were right.' : 'Đúng rồi cũng nên đọc lời giải.'}</p>${them ? `\n${thaySo(them((a, b) => (n === 'en' ? a : b), n === 'en'), n === 'en')}` : ''}
</div>
`).join(''),
  title: `${chuong === 0 ? 'Section 0 quiz' : `Chapter ${chuong} quiz`} — ${en}|||${chuong === 0 ? 'Quiz Mục 0' : `Quiz Chương ${chuong}`} — ${vi}`,
  slug, type: 'QUIZ', isFreePreview: true, description: moTa, quiz: { timeLimitSeconds: giay, questions: caCay(cau) },
});
