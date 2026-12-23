/**
 * OSG202 — bộ dựng gọn cho Chương 8–12 và ⭐ Chuyên sâu (23/12/2026). Tệp "_" ⇒ bộ xuất bỏ qua.
 *  - `tn` trắc nghiệm (đáp án đúng viết ĐẦU TIÊN, phương án song ngữ, xáo theo nội dung) · `thuTu` sắp bước · `bang` điền bảng (đáp án do mã tính).
 *  - `ham` viết hàm: mong đợi = output lời giải; `sai` = bài làm sai mẫu, máy chấm không bắt được thì ném lỗi lúc dựng; `dung` = bài đúng viết
 *    kiểu khác, bị chấm oan cũng ném lỗi (_chung/saiMauJs.mjs).
 */
import * as A from '../../api-design-practice/nguon/_api.mjs';
import { soatSaiMau } from '../../_chung/saiMauJs.mjs';
export const { c, pre, bang1, soNhan } = A;
export const KHOA = 'operating-systems';
const THE = ['osg202'];
const en = (t) => ({ en: t[0], vi: t[1] });
const o = (t) => (Array.isArray(t) ? (t[0] === t[1] ? t[0] : `${t[0]}<br><i style="opacity:.75">${t[1]}</i>`) : t);
const chung = (s) => ({ ten: en(s.ten), kho: s.kho, phut: s.phut, en: s.mo[0], vi: s.mo[1], goiY: s.goi, loi: s.loi, kn: s.kn });
/** cau: [[đề en, đề vi, [phương án [en, vi]…], [giải en, vi], soDung?]…] */
export const tn = (s) => ({ ...A.cs({ ...chung(s), cau: s.cau.map(([a, b, opts, gt, dung], i) => (dung ? A.qn(`c${i + 1}`, [a, b], opts.map(o), dung, gt) : A.q(`c${i + 1}`, [a, b], opts.map(o), gt))) }), the: THE });
export const thuTu = (s) => ({ ...A.cs({ ...chung(s), loai: 'order', cau: [A.ord('o1', s.hoi, s.buoc.map(o), s.giai)] }), the: THE });
/** cot: [[ma, tên, luaChon?]…]; hang: mảng object đủ cột; cột nằm trong `dien` là ô phải điền */
export const bang = (s) => ({ ...A.cs({ ...chung(s), loai: 'table', bang: [A.bang1('b1', s.hoi, s.cot.map(([ma, ten, luaChon]) => ({ ma, ten, ...(luaChon ? { luaChon } : {}) })), s.hang.map((h) => ({ o: Object.fromEntries(Object.entries(h).filter(([k]) => !s.dien.includes(k)).map(([k, v]) => [k, String(v)])), a: Object.fromEntries(s.dien.map((k) => [k, Array.isArray(h[k]) ? h[k] : String(h[k])])) })), s.giai)] }), the: THE });
/** ca: [[lời gọi, [mô tả en, vi]?]…]; `an` ca cuối là ca ẩn */
export const ham = (s) => soatSaiMau({ ...A.jsBai({ ten: en(s.ten), kho: s.kho, phut: s.phut, en: s.mo[0], vi: s.mo[1], goiY: s.goi, loi: s.loi, gt: s.gt, kn: s.kn, dau: s.dau, giai: s.giai, cases: s.ca.map(([goi, moTa], i) => ({ goi, ...(moTa ? { moTa } : {}), ...(i >= s.ca.length - s.an ? { an: true } : {}) })) }), the: THE }, s.sai, s.dung);
export const modun = (slug, ten, de) => ({ slug, ten, khoa: KHOA, baiHoc: slug, de });
