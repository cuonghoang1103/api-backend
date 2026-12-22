/**
 * Đề trắc nghiệm chỉ có ẢNH trang đề gốc (EX-01, EX-02 — 22/12/2026).
 *
 * Trong CSDL mỗi trang ảnh là một câu WRITE của một đề PE/WRITE. Ở đây chuyển thành đề FE với câu MCQ có phương án
 * "A", "B"… NGAY LÚC ĐỌC, nên web, iOS và app máy tính cùng có chỗ chọn đáp án mà không phải sửa dữ liệu.
 *
 * Số phương án, số đáp án phải chọn và đáp án của từng trang nằm ở `content/exams/_de-anh.json`, dựng bằng
 * `scripts/exam-de-anh.mjs` (đọc chữ trong ảnh ngay trên máy, rồi so với câu cùng môn đã có đáp án). Trang chưa có đáp án
 * thì vẫn chọn được nhưng không tính điểm; đề không có đáp án nào thì chỉ cho luyện.
 */
import fs from 'node:fs';
import path from 'node:path';
import { kyNangDe, laFeLuuNhamPe, type DeTho } from './loaiDe.js';

/** [x, y, rộng, cao] theo phần của ảnh; số thứ năm (ở `manh`, `dai`) = 1 là phương án vốn được làm nổi. */
export type Hop = [number, number, number, number, number?];
export interface TrangDeAnh {
  /** Mỗi ký tự là số phương án của một trang; 0 = trang không phải trắc nghiệm hoặc không đọc được. */
  pa: string;
  /** Số đáp án phải chọn của từng trang. */
  chon: string;
  /** Đáp án từng trang ("C", "ACD"); "" = chưa có. */
  dap: string[];
  /** Nguồn đáp án từng trang: T đọc tay · I in sẵn trên trang đề · G ghép từ câu cùng môn · - chưa có. */
  nguon?: string;
  /** Chỗ in sẵn đáp án trên ảnh [x, y, rộng, cao] theo phần của ảnh: máy chủ xoá đi trong ảnh trả cho người đang thi (anhDe.ts). */
  che?: Record<string, Hop[]>;
  /** Trang có phương án in đậm: ô của MỌI phương án, để vẽ lại tất cả bằng cùng một nét. */
  manh?: Record<string, Hop[]>;
  /** Trang có dải tô xanh (kiểu thẻ xanh có hình): ô của MỌI hàng, để dựng lại tất cả. */
  dai?: Record<string, Hop[]>;
  /**
   * Chữ của mọi phương án, cho trang có phương án in đậm hoặc dải xanh: vùng phương án bị cắt khỏi ảnh (nằm trong `che`) và in bằng chữ
   * trên nút. Vẽ lại kiểu gì máy vẫn đoán được đáp án từ hình thức. Trang không đọc chắc chữ thì có `manh`/`dai` và không tính điểm.
   */
  chuPa?: Record<string, string[]>;
}

export const LOI_DAN_ANH = 'Pick the answer shown on the original page.|||Chọn đáp án theo trang đề gốc.';
const PA_KHI_KHONG_RO = 6;
const thoat = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Trang có chữ phương án (`chuPa`) thì trả chữ, còn lại chỉ có chữ cái và người học nhìn ảnh. */
const phuongAn = (t: TrangDeAnh | null, i: number, n: number) => t?.chuPa?.[i]?.map((x) => ({ text: thoat(x) })) ?? Array.from({ length: n }, (_, k) => ({ text: String.fromCharCode(65 + k) }));

let taoDuongChe: (id: number) => string | null = () => null;
/** anhDe.ts đăng ký vào đây để tệp này không phải nạp sharp và CSDL. */
export const datDuongChe = (f: (id: number) => string) => { taoDuongChe = f; };

let kho: Record<string, TrangDeAnh> | null = null;
export function trangDeAnh(courseCode: string | null | undefined, code: string | null | undefined): TrangDeAnh | null {
  if (!kho) {
    try { kho = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'exams', '_de-anh.json'), 'utf8')) as Record<string, TrangDeAnh>; }
    catch { kho = {}; }
  }
  return kho[`${courseCode ?? ''}|${code ?? ''}`] ?? null;
}
/** Chỉ dùng trong test. */
export const datKhoDeAnh = (k: Record<string, TrangDeAnh> | null) => { kho = k; };

type CoMa = DeTho & { code?: string | null };

/** Đề ảnh này có phải trắc nghiệm không: theo số trang đọc ra được phương án; chưa có dữ liệu thì theo số trang. */
export function laTracNghiemAnh(e: CoMa, courseCode: string | null | undefined, soTrang: number): boolean {
  if (!(laFeLuuNhamPe(e) || (e.kind === 'FE' && e.peType == null)) || kyNangDe(e) === 'VIET') return false;
  const t = trangDeAnh(courseCode, e.code);
  if (t && t.pa.length === soTrang) return [...t.pa].filter((x) => x !== '0').length * 2 >= soTrang;
  return soTrang >= 8;
}

/** `kind`/`peType` để trả ra ngoài cho một đề chưa nạp câu (chỉ biết số câu). */
/** Đề ảnh cuối kỳ không trả lời được bằng nút A–D: phần Viết, hoặc mỗi trang chụp nhiều câu. Dù CSDL ghi FE vẫn mở phòng viết bài. */
const laVietAnh = (e: CoMa, courseCode: string | null | undefined, soTrang: number) =>
  e.kind === 'FE' && !e.peType && laFeLuuNhamPe({ ...e, kind: 'PE', peType: 'WRITE' }) && !laTracNghiemAnh(e, courseCode, soTrang);

export function kieuDe(e: CoMa, courseCode: string | null | undefined, soCau: number): { kind: 'FE' | 'PE'; peType: string | null } {
  if (e.kind === 'PE' && laFeLuuNhamPe(e) && laTracNghiemAnh(e, courseCode, soCau)) return { kind: 'FE', peType: null };
  if (trangDeAnh(courseCode, e.code)?.pa.length === soCau && laVietAnh(e, courseCode, soCau)) return { kind: 'PE', peType: 'WRITE' };
  return { kind: e.kind as 'FE' | 'PE', peType: e.peType || null };
}

export type DapAn = 'DU' | 'MOT_PHAN' | 'KHONG';
/** Dưới một nửa số câu có đáp án thì chưa đủ để cho điểm: đề chỉ để luyện, câu nào có đáp án vẫn kiểm tra được. */
export const duDeCham = (co: number, tong: number) => co > 0 && co * 2 >= tong;
export const tinhDapAn = (co: number, tong: number): DapAn => (!duDeCham(co, tong) ? 'KHONG' : co >= tong ? 'DU' : 'MOT_PHAN');

export interface CauTho { kind: string; prompt: string; imageUrl: string | null; options: unknown; correctIndexes: number[]; rubric?: unknown; id?: number; anhChe?: string | null }

const chiSo = (dap: string) => [...dap].map((c) => c.charCodeAt(0) - 65).filter((i) => i >= 0 && i < 8);

/** Câu trong đề có đang ở dạng "trang ảnh" không (chưa chép thành chữ). */
export const laTrangAnh = (q: CauTho) => q.kind === 'WRITE' && !!q.imageUrl;

/**
 * Đổi đề ảnh thành đề trắc nghiệm. Trả nguyên đối tượng cũ nếu không phải. Số câu phải khớp dữ liệu đã đọc, lệch thì bỏ
 * dữ liệu đó (đề vừa được sửa) chứ không gán đáp án của trang này cho trang khác.
 */
export function chuanDeAnh<Q extends CauTho, E extends CoMa & { questions: Q[] }>(exam: E, courseCode: string | null | undefined): E {
  const qs = exam.questions;
  if (!qs.length || !qs.every(laTrangAnh)) return exam;
  if (laVietAnh(exam, courseCode, qs.length)) return { ...exam, kind: 'PE', peType: 'WRITE' };
  if (!laTracNghiemAnh(exam, courseCode, qs.length)) return exam;
  const t0 = trangDeAnh(courseCode, exam.code);
  const t = t0 && t0.pa.length === qs.length ? t0 : null;
  // Một trang có in đáp án là cả đề trả ảnh đã xoá: đường ảnh gốc đánh số liền nhau, lộ một trang là đoán ra trang khác.
  const coChe = !!(t?.che || t?.manh || t?.dai);
  const questions = qs.map((q, i): Q => {
    const n = Number(t?.pa[i] ?? 0) || PA_KHI_KHONG_RO;
    const dung = chiSo(t?.dap[i] ?? '').filter((x) => x < n);
    return {
      ...q, kind: 'MCQ', prompt: LOI_DAN_ANH, rubric: null,
      options: phuongAn(t, i, n),
      correctIndexes: dung, anhChe: coChe && q.id ? taoDuongChe(q.id) : null,
    };
  });
  return { ...exam, kind: 'FE', peType: null, questions, instructions: null };
}

/** Số đáp án phải chọn của câu ảnh khi chưa có đáp án (đọc từ dòng "Choose 2 answers"); 0 = không rõ. */
export function soPhaiChon(courseCode: string | null | undefined, code: string | null | undefined, viTri: number, soTrang: number): number {
  const t = trangDeAnh(courseCode, code);
  return t && t.pa.length === soTrang ? Number(t.chon[viTri] ?? 0) || 0 : 0;
}
export const laCauAnh = (q: { prompt: string }) => q.prompt === LOI_DAN_ANH;

/** Chữ đọc được trong ảnh (OCR), chỉ dùng làm ngữ cảnh cho gia sư AI. Tệp: content/exams/_de-anh-chu/<MÃ>.json. */
const khoChu = new Map<string, Record<string, string[]>>();
export function chuTrongAnh(courseCode: string | null | undefined, code: string | null | undefined, viTri: number): string | null {
  const ma = String(courseCode ?? '').replace(/[^A-Za-z0-9]/g, '');
  if (!ma || !code) return null;
  let m = khoChu.get(ma);
  if (!m) {
    try { m = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'exams', '_de-anh-chu', `${ma}.json`), 'utf8')) as Record<string, string[]>; }
    catch { m = {}; }
    if (khoChu.size > 20) khoChu.clear();
    khoChu.set(ma, m);
  }
  return m[code]?.[viTri] || null;
}
export function kemChuTrongAnh<Q extends CauTho>(q: Q, courseCode: string | null | undefined, code: string | null | undefined, viTri: number): Q {
  if (!laCauAnh(q)) return q;
  const chu = chuTrongAnh(courseCode, code, viTri);
  return { ...q, prompt: chu ? `(Đọc tự động từ ảnh trang đề, có thể sai vài ký tự)\n${thoat(chu)}` : '(Câu này chỉ có ảnh, chưa đọc được chữ. Hãy nói thẳng là bạn không thấy đề và nhờ học viên gõ lại câu hỏi.)' };
}

/** Một câu ảnh đứng riêng (sổ tay): vị trí trang chính là sortOrder của câu. */
export function chuanCauAnh<Q extends CauTho & { sortOrder: number }>(q: Q, exam: CoMa, courseCode: string | null | undefined): Q & { chiAnh: boolean } {
  const t = trangDeAnh(courseCode, exam.code);
  if (!laTrangAnh(q) || !laFeLuuNhamPe({ ...exam, kind: 'PE', peType: 'WRITE' }) || !t || !laTracNghiemAnh(exam, courseCode, t.pa.length)) return { ...q, chiAnh: false };
  const n = Number(t.pa[q.sortOrder] ?? 0) || PA_KHI_KHONG_RO;
  return {
    ...q, kind: 'MCQ', prompt: LOI_DAN_ANH, rubric: null, chiAnh: true,
    // Sổ tay để ôn lại: ảnh đã xoá đáp án, đáp án chỉ hiện khi bấm xem.
    imageUrl: (t.che || t.manh || t.dai) && q.id ? taoDuongChe(q.id) ?? q.imageUrl : q.imageUrl,
    options: phuongAn(t, q.sortOrder, n), correctIndexes: chiSo(t.dap[q.sortOrder] ?? '').filter((x) => x < n),
  };
}
