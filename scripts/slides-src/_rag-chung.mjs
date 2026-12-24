/**
 * _rag-chung.mjs — khuôn slide khoá /courses/rag-vector-search (deck rag-NN-M; 24/12/2026). Mã và output lấy thẳng từ bài (chạy thật): xem _chay-chung.mjs.
 *   const B = lamRag({ so: '0.1', chuong: 0 }, (t, en, K) => [ { t: t('EN','VI'), body: K.ma('0-1-dem'), g: … }, … ]);
 * Dữ liệu của khoá là tiếng Việt: output giữ nguyên ở cả hai bản, bản EN thêm dòng dich(…) nói câu đó nghĩa là gì.
 */
import { taoKhoa } from './_chay-chung.mjs';
export * from './_chay-chung.mjs';

const chung = { khoa: 'RAG & Vector Search', duong: 'courses/rag-vector-search', bieuTuong: '🔎' };
const MD = { en: { ...chung, khau: 'answers from your own documents, with sources' }, vi: { ...chung, khau: 'trả lời bằng tài liệu của bạn, có nguồn' } };
const CH = [['Section 0 — Why RAG', 'Mục 0 — Vì sao cần RAG'], ['Chapter 1 — Embeddings', 'Chương 1 — Embedding'], ['Chapter 2 — Chunking', 'Chương 2 — Cắt đoạn'], ['Chapter 3 — pgvector', 'Chương 3 — pgvector'], ['Chapter 4 — Storing', 'Chương 4 — Lưu trữ'],
  ['Chapter 5 — Hybrid search', 'Chương 5 — Tìm kiếm lai'], ['Chapter 6 — Reranking', 'Chương 6 — Rerank'], ['Chapter 7 — Sources', 'Chương 7 — Trích nguồn'], ['Chapter 8 — Measuring', 'Chương 8 — Đo chất lượng'], ['Chapter 9 — Running it', 'Chương 9 — Vận hành'],
  ['Chapter 10 — Your project', 'Chương 10 — Dự án'], ['Chapter 11 — Access and safety', 'Chương 11 — Quyền xem, an toàn'], ['Chapter 12 — Going further', 'Chương 12 — Khi RAG đơn giản chưa đủ']];
export const lamRag = await taoKhoa({ goc: 'rag-vector-search', MD, CH, title: 'terminal — Python 3.14' });
export const c = (x) => `<code class="i">${x}</code>`;
/** Dòng dịch cho bản EN (bản VI bỏ trống): dich(en, 'nghĩa tiếng Anh của output phía trên'). */
export const dich = (en, chu) => (en ? `<div style="font-size:17.5px;line-height:1.35;color:#5b6472;margin-top:-8px!important">🇻🇳 → 🇬🇧 ${chu}</div>` : '');
/** Mũi tên SVG: defs + hàm vẽ ô, đường. */
export const ve = (w, h, ruot) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs>${[['x', '#555'], ['l', '#2e7d32'], ['d', '#c0281c'], ['b', '#245077'], ['c', '#c2571a']].map(([k, m]) => `<marker id="mr${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`).join('')}</defs>${ruot}</svg>`;
const MAU = { x: ['#555', '#f4f5f7'], l: ['#2e7d32', '#eef8f1'], d: ['#c0281c', '#fdf0ee'], b: ['#245077', '#eef4fb'], c: ['#c2571a', '#fff7ee'], t: ['#7a4fb5', '#f6f1fc'] };
/** o(x, y, w, h, màu, tiêu đề, dòng phụ?) — ô bo góc trong ve(). */
export const o = (x, y, w, h, m, a, b, { fs = 21, fp = 16.5 } = {}) => { const [s, n] = MAU[m], k = b ? h / 2 - 4 : h / 2 + fs * 0.35; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${n}" stroke="${s}" stroke-width="3"/><text x="${x + w / 2}" y="${y + k}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${s}">${a}</text>${b ? `<text x="${x + w / 2}" y="${y + h / 2 + fp + 5}" text-anchor="middle" font-size="${fp}" fill="#333">${b}</text>` : ''}`; };
/** mt('M… L…', màu, nét đứt?) — đường có mũi tên trong ve(). */
export const mt = (d, m = 'x', dut) => `<path d="${d}" stroke="${MAU[m][0]}" stroke-width="3.5" fill="none"${dut ? ' stroke-dasharray="8 6"' : ''} marker-end="url(#mr${m})"/>`;
/** chu(x, y, chữ, { màu, fs, đậm, neo }) — chữ rời trong ve(). */
export const chu = (x, y, s, { m = '#333', fs = 18, d = 400, a = 'middle' } = {}) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${fs}" font-weight="${d}" fill="${m}">${s}</text>`;
