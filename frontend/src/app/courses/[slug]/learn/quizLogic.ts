/**
 * Phần THUẦN của trình làm quiz trong bài (22/12/2026): chấm, đảo thứ tự đáp án, nhận diện câu KHÔNG được đảo.
 * Test: npx tsx --test frontend/src/lib/quizBaiHoc.test.ts
 */
import { nhacChuPhuongAn } from '../../../../lib/nhacChuPhuongAn';

export type QuizQuestionType = 'MC' | 'ESSAY';
export interface QuizQuestion {
  id: string;
  type?: QuizQuestionType;
  question: string;
  code?: string;
  codeLang?: string;
  options: string[];
  correctIndex?: number;
  correctIndexes?: number[];
  sampleAnswer?: string;
  explanation?: string;
  points: number;
}

export function correctSet(q: QuizQuestion): Set<number> {
  if (Array.isArray(q.correctIndexes)) return new Set(q.correctIndexes);
  if (typeof q.correctIndex === 'number') return new Set([q.correctIndex]);
  return new Set();
}

/** `picked` là chỉ số GỐC trong `q.options` — không phụ thuộc thứ tự đang hiện. */
export function laDung(q: QuizQuestion, picked: readonly number[]): boolean {
  const dung = correctSet(q);
  return dung.size > 0 && picked.length === dung.size && picked.every((p) => dung.has(p));
}

const nua = (s: string): string[] => String(s ?? '').split('|||').map((x) => x.trim()).filter(Boolean);

/** "10 ms", "<= 1.5 GB", "1.000", "10–20", "O(1)"… không: chỉ nhận chuỗi MỞ ĐẦU bằng số và ngắn. */
function soDau(s: string): number | null {
  const m = /^[<>≤≥=~≈±$]*\s*(-?\d[\d.,]*)(.*)$/.exec(s.replace(/`/g, '').trim());
  if (!m || m[2]!.trim().split(/\s+/).length > 4) return null;
  const n = Number(m[1]!.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.').replace(/[.,]$/, ''));
  return Number.isFinite(n) ? n : null;
}

/** Dãy số đã xếp tăng/giảm dần (thứ tự là một phần của đề) hoặc cặp Đúng/Sai. */
function coThuTu(options: readonly string[]): boolean {
  const dau = options.map((o) => nua(o)[0] ?? '');
  if (dau.length === 2 && /^(true|false|yes|no|đúng|sai|có|không)$/i.test(dau[0]!) && /^(true|false|yes|no|đúng|sai|có|không)$/i.test(dau[1]!)) return true;
  if (dau.length < 3) return false;
  const so = dau.map(soDau);
  if (so.some((n) => n === null)) return false;
  const ds = so as number[];
  return ds.every((n, i) => i === 0 || n >= ds[i - 1]!) || ds.every((n, i) => i === 0 || n <= ds[i - 1]!);
}

/** true ⇒ giữ nguyên thứ tự tác giả viết. */
export function phuThuocViTri(q: QuizQuestion): boolean {
  const ds = q.options ?? [];
  return nhacChuPhuongAn({ question: q.question, options: ds, explanation: q.explanation, code: q.code }) || coThuTu(ds);
}

function bam(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Thứ tự HIỂN THỊ (mảng chỉ số gốc). Cùng câu + cùng hạt giống ⇒ cùng thứ tự, nên render lại không nhảy. */
export function thuTuHienThi(q: QuizQuestion, hatGiong: number): number[] {
  const tt = (q.options ?? []).map((_, i) => i);
  if (phuThuocViTri(q)) return tt;
  let a = (bam(q.id + q.question) ^ hatGiong) >>> 0;
  const ngau = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = tt.length - 1; i > 0; i--) {
    const j = Math.floor(ngau() * (i + 1));
    [tt[i], tt[j]] = [tt[j]!, tt[i]!];
  }
  return tt;
}

/** Hạt giống cho lượt mới — thử tới khi ít nhất một câu có thứ tự KHÁC lượt trước (nếu có câu đảo được). */
export function hatGiongMoi(ds: readonly QuizQuestion[], cu: number | null, ngau: () => number = Math.random): number {
  const chuKy = (h: number) => JSON.stringify(ds.map((q) => thuTuHienThi(q, h)));
  const truoc = cu === null ? null : chuKy(cu);
  let h = 0;
  for (let i = 0; i < 12; i++) {
    h = Math.floor(ngau() * 0xffffffff) >>> 0;
    if (truoc === null || chuKy(h) !== truoc) break;
  }
  return h;
}

/** Chữ cái của phương án theo thứ tự ĐANG HIỆN: 0 ⇒ "A". */
export const chuPhuongAn = (viTri: number): string => String.fromCharCode(65 + viTri);

/** Phím A, B, C… ⇒ chỉ số GỐC của phương án đang mang chữ đó; phím khác, có Ctrl/⌘/Alt, hoặc vượt số phương án ⇒ null. */
export function phimChonPhuongAn(e: { key: string; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean }, thuTu: readonly number[]): number | null {
  if (e.ctrlKey || e.metaKey || e.altKey || !/^[a-z]$/i.test(e.key)) return null;
  return thuTu[e.key.toUpperCase().charCodeAt(0) - 65] ?? null;
}
