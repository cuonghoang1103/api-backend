/**
 * Phần THUẦN của trình làm quiz trong bài (22/12/2026): chấm, đảo thứ tự đáp án, nhận diện câu KHÔNG được đảo.
 * Test: npx tsx --test frontend/src/lib/quizBaiHoc.test.ts
 */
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

const CHU = '[A-Fa-f]';
/** Đáp án nói về đáp án KHÁC theo vị trí. */
const TRONG_DAP_AN = [
  /\b(all|none|both|any|neither|either|some)\s+(of\s+)?(the\s+)?(above|these|those|below|other (options|answers|choices))\b/i,
  /\b(all|none|both|neither|each)\s+of\s+(them|the (options|answers|choices|statements))\b/i,
  /^(all|both|none|neither)\s+(are|is|were)\s+(correct|right|true|wrong|false|incorrect)\b/i,
  /tất cả\s+(đều\s+)?(đúng|sai)(\s|$|[.,;)])/i,
  /(tất cả|toàn bộ|mọi)\s+(các\s+)?(đáp án|phương án|lựa chọn|câu|ý|điều)(?!\p{L})/iu,
  /(tất cả|cả)\s+(các\s+)?(đều\s+)?(ở\s+)?trên(\s|$|[.,;)])/i,
  /\bcả\s+(hai|ba|bốn|năm|[2-6])(\s+(đáp án|phương án|lựa chọn|câu|ý|điều|cái))?(\s+(trên|đều|này))?\s*([.,;)]|$|đều|trên)/i,
  /không\s+(có\s+)?(đáp án|phương án|lựa chọn|câu|ý|cái|điều)\s+nào/i,
  new RegExp(`^\\(?${CHU}\\)?\\s*(,|&|\\+|/|and|or|và|hoặc)\\s*\\(?${CHU}\\)?(\\b|$)`),
  new RegExp(`\\b(both|cả|only|chỉ|either|neither)\\s+\\(?[A-F]\\)?\\s*(,|&|\\+|/|and|or|nor|và|hoặc|$)`, 'i'),
];
/** Đề hoặc lời giải gọi đáp án bằng chữ cái / thứ tự ("đáp án B", "option 2", "the first answer") — đảo là lệch chữ. */
const GOI_THEO_CHU = [
  /\b([Oo]ption|[Aa]nswer|[Cc]hoice)s?\s+\(?([A-F]|[1-6])\)?(?![\w-])/,
  /(đáp án|phương án|lựa chọn)\s+\(?([A-F]|[1-6])\)?(?![\p{L}\p{N}-])/iu,
  /\bthe\s+(first|second|third|fourth|last|previous|next)\s+(option|answer|choice)\b/i,
  /(đáp án|phương án|lựa chọn)\s+(đầu tiên|đầu|cuối|cuối cùng|thứ\s+\S+|phía trên|bên trên)/i,
];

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
  if (ds.some((o) => nua(o).some((s) => TRONG_DAP_AN.some((r) => r.test(s))))) return true;
  if ([...ds, q.question, q.explanation ?? ''].some((o) => nua(o).some((s) => GOI_THEO_CHU.some((r) => r.test(s))))) return true;
  return coThuTu(ds);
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
