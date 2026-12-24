/**
 * _py-chung.mjs — khuôn slide khoá /courses/python (deck py-NN-M; 23/12/2026). Mã và output lấy thẳng từ bài (chạy thật bằng Python 3.15.3): xem _chay-chung.mjs.
 *   const B = lamPy({ so: '0.1', chuong: 0 }, (t, en, K) => [ { t: t('EN','VI'), body: K.ma('s00-who'), g: … }, … ]);
 */
import { taoKhoa, bg, esc } from './_chay-chung.mjs';
export * from './_chay-chung.mjs';

const MD = {
  en: { khoa: 'Python', duong: 'courses/python', bieuTuong: '🐍', khau: 'for people who already write JavaScript' },
  vi: { khoa: 'Python', duong: 'courses/python', bieuTuong: '🐍', khau: 'cho người đã biết JavaScript' },
};
const CH = [['Section 0 — Why Python', 'Mục 0 — Vì sao Python'], ['Chapter 1 — Types and control flow', 'Chương 1 — Kiểu dữ liệu và luồng'], ['Chapter 2 — Functions and modules', 'Chương 2 — Hàm và module'],
  ['Chapter 3 — Data structures', 'Chương 3 — Cấu trúc dữ liệu'], ['Chapter 4 — Object-oriented Python', 'Chương 4 — Hướng đối tượng'], ['Chapter 5 — Errors and files', 'Chương 5 — Lỗi và tệp'], ['Chapter 6 — Modern tooling', 'Chương 6 — Công cụ hiện đại'], ['Chapter 7 — Testing with pytest', 'Chương 7 — Test với pytest'], ['Chapter 8 — Calling HTTP APIs', 'Chương 8 — Gọi HTTP API'],
  ['Chapter 9 — Async Python', 'Chương 9 — Python bất đồng bộ'], ['Chapter 10 — Data basics', 'Chương 10 — Nền dữ liệu'], ['Chapter 11 — Small data tool', 'Chương 11 — Công cụ dữ liệu nhỏ'], ['Chapter 12 — Final project', 'Chương 12 — Dự án cuối']];

export const lamPy = await taoKhoa({ goc: 'python', MD, CH, title: 'terminal — Python 3.15.3' });
/** Bảng JS ↔ Python: hàng [js, py, chú ý?]; ô mã tự bọc <code>. */
export const jsPy = (t, hang, o = {}) => bg(['JavaScript', 'Python', t('Watch out', 'Để ý')], hang.map(([a, b, c = '']) => [`<code style="white-space:pre-wrap">${esc(a)}</code>`, `<code style="white-space:pre-wrap;color:#245077;font-weight:700">${esc(b)}</code>`, c]), { fs: 20, ...o });
