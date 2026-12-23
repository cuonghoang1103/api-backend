/**
 * Xem lại lượt thi cũ khi đề đã đổi (WEB-47, 22/12/2026).
 *
 * Lượt nộp từ 22/12/2026 mang ảnh chụp đề (`exam_attempts.de_chup`) ⇒ `dungAnhChup`. Lượt cũ hơn chỉ có chỉ số phương án
 * kèm mã câu lúc nộp; trước 09/11/2026 seed xoá rồi tạo lại câu nên mã đó không còn ⇒ `ghepLuotCu` ghép theo THỨ TỰ câu.
 * Không bao giờ đoán: chỉ hiện lựa chọn khi lịch sử đề trong git (`content/exams/_lich-su-de.json`, dựng bằng
 * scripts/exam-lich-su-de.mjs) nói câu đó còn nguyên hoặc chỉ đổi thứ tự phương án, VÀ kết quả đúng/sai đã lưu khớp lại
 * với đáp án hiện tại. Không chắc thì trả `KHONG_CHAC`, trang xem lại nói thẳng là không khôi phục được. Chỉ đọc, không ghi CSDL.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface CauHienTai { id: number; kind: string; prompt: string; options: unknown; correctIndexes: number[] }
export interface KetQuaCau { questionId: number; kind?: string; correct?: boolean; selected?: number[]; [k: string]: unknown }
type Doi = 0 | 'p' | 'k' | number[];
export interface LichSu { h: string; d?: Array<[number, number, Record<string, Doi>]> }
export type TinhTrang = 'DUNG' | 'KHONG_CHAC';
export interface CauGhep { per: KetQuaCau | null; traLoi: unknown; tinhTrang: TinhTrang; suaDapAn: boolean }

/** Commit rồi mới seed: bản đề có thể lên web chậm vài ngày, hoặc sớm hơn commit một chút (deploy.sh đẩy cây làm việc). */
const TRE = 3 * 86_400; const SOM = 86_400;
/** Từ lúc này seed tự đổi chỉ số của lượt cũ theo thứ tự mới (WEB-23) — lượt còn đúng mã câu thì đã được đổi rồi. */
const SEED_TU_DOI = Date.parse('2026-12-21T17:00:00Z') / 1000;

const chuoiPA = (o: unknown) => (Array.isArray(o) ? o.map((x) => String((x as { text?: string })?.text ?? '')) : []);
/** Phải giống hệt `vanTayCau` trong scripts/_exam-lich-su.mjs (có test đối chiếu). */
export const vanTay = (q: { kind: string; prompt: string; options: unknown; correctIndexes: number[] }) => createHash('sha1')
  .update(JSON.stringify([q.kind, q.prompt, chuoiPA(q.options), [...(q.correctIndexes ?? [])].sort((a, b) => a - b)])).digest('hex').slice(0, 6);
const cungBo = (a: number[], b: number[]) => a.length === b.length && [...a].sort((x, y) => x - y).join() === [...b].sort((x, y) => x - y).join();

let kho: Record<string, LichSu> | null = null;
/** Lịch sử của một đề; null khi đề không nằm trong content/exams (tạo tay ở trang admin). */
export function lichSuDe(course: { slug?: string | null; courseCode?: string | null } | null, kind: string, code: string | null): LichSu | null {
  if (!kho) {
    try { kho = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'exams', '_lich-su-de.json'), 'utf8')) as Record<string, LichSu>; }
    catch { kho = {}; }
  }
  for (const k of [course?.courseCode, course?.slug]) if (k && kho[`${k}|${kind}|${code ?? ''}`]) return kho[`${k}|${kind}|${code ?? ''}`];
  return null;
}

/** Trả một mục cho mỗi câu HIỆN TẠI, cùng thứ tự. `luc` = thời điểm nộp (giây). */
export function ghepLuotCu(p: { cau: CauHienTai[]; perQuestion: KetQuaCau[]; correctCount?: number; answers: Record<string, unknown>; luc: number; lichSu: LichSu | null }): CauGhep[] {
  const { cau, perQuestion: per, answers, luc, lichSu } = p;
  const theoMa = new Map(per.map((x) => [x.questionId, x]));
  const conMa = cau.some((q) => theoMa.has(q.id));
  const doi = lichSu?.d ?? [];
  const khongChac = (): CauGhep => ({ per: null, traLoi: null, tinhTrang: 'KHONG_CHAC', suaDapAn: false });

  // Chưa chấm (hết giờ mà không nộp): chỉ có bài tự lưu theo mã câu. Vẫn phải qua cùng phép soát — mã câu có thể đã mang câu khác.
  if (!per.length) {
    const coTraLoi = cau.filter((q) => q.kind === 'MCQ' && Array.isArray(answers[String(q.id)]));
    const gia = coTraLoi.length ? ghepLuotCu({ ...p, correctCount: undefined, perQuestion: coTraLoi.map((q) => ({ questionId: q.id, selected: answers[String(q.id)] as number[] })) }) : [];
    return cau.map((q, i) => (coTraLoi.includes(q) ? { ...gia[i], per: null } : { per: null, traLoi: answers[String(q.id)] ?? null, tinhTrang: 'DUNG', suaDapAn: false }));
  }

  // Lịch sử đề đánh số theo TỆP, gồm cả câu đã ẩn (`an: true`); `cau` chỉ có câu đang hiện ⇒ có câu ẩn thì tra chỗ theo vân tay.
  const vt = lichSu ? Array.from({ length: Math.floor(lichSu.h.length / 6) }, (_, k) => lichSu.h.slice(k * 6, k * 6 + 6)) : [];
  const coCauAn = vt.length > cau.length;
  if (!conMa) {
    // Số câu lúc nộp phải khớp số câu của bản đề khi đó, và số câu đúng đã lưu phải khớp từng câu.
    const soLuc = new Set([doi.find((d) => d[0] > luc)?.[1] ?? (coCauAn ? vt.length : cau.length)]);
    for (const d of doi) if (d[0] > luc - TRE && d[0] <= luc + SOM) soLuc.add(d[1]);
    const dung = per.filter((x) => x.kind !== 'CODE' && x.correct).length;
    if (!lichSu || !soLuc.has(per.length) || (p.correctCount != null && p.correctCount !== dung)) return cau.map(khongChac);
  }

  // Câu còn đúng mã nhưng nội dung không phải bản nào trong lịch sử đề ⇒ đề sửa sau lần dựng cuối, không biết sửa gì.
  // Seed giữ mã theo NỘI DUNG nên câu có thể đứng chỗ khác trong lịch sử: tra theo vân tay, không theo vị trí.
  const choTrongLichSu = (q: CauHienTai, i: number) => { const v = vanTay(q); return vt[i] === v ? i : vt.indexOf(v); };
  /** Lượt ghép theo chỗ mà đề có câu ẩn: hai câu giống hệt nhau thì không biết câu nào là câu nào. */
  const choDuyNhat = (q: CauHienTai) => { const v = vanTay(q); const k = vt.indexOf(v); return vt.lastIndexOf(v) === k ? k : -1; };

  let lech = false;
  const ra = cau.map((q, i): CauGhep => {
    const viTri = conMa ? (lichSu ? choTrongLichSu(q, i) : i) : coCauAn ? choDuyNhat(q) : i;
    const x = conMa ? theoMa.get(q.id) : per[viTri];
    if (!x) return q.kind === 'MCQ' ? khongChac() : { per: null, traLoi: answers[String(q.id)] ?? null, tinhTrang: 'DUNG', suaDapAn: false }; // câu thêm sau lượt thi này
    let ax: number[] | null = null; let suaDapAn = false; let mat = false; let khacCau = false;
    if (viTri < 0) { mat = true; khacCau = true; }
    for (const [t, soTruoc, cs] of doi) {
      if (t <= luc - TRE) continue;
      // Lúc đó đề chưa có tới chỗ này mà lượt thi lại có câu này ⇒ câu đã dời chỗ, lịch sử theo chỗ không nói được gì.
      if (viTri >= soTruoc) { mat = true; khacCau = true; continue; }
      const c = cs[viTri];
      if (c === undefined) continue;
      if (c === 'k') { suaDapAn = true; continue; }
      if (c === 0) { mat = true; khacCau = true; continue; }
      if (c === 'p') { mat = true; continue; }
      if (conMa && t >= SEED_TU_DOI) continue;
      if (t <= luc + SOM) { mat = true; continue; } // không biết lúc nộp là bản nào
      ax = ax ? ax.map((y) => c[y]) : c;
    }
    // Đề sửa sau lần dựng lịch sử cuối: câu cũ mất mã thì không còn gì để tin.
    if (!conMa && lichSu!.h.slice(viTri * 6, viTri * 6 + 6) !== vanTay(q)) { mat = true; khacCau = true; }
    // Bỏ trống thì phương án viết lại thế nào cũng vẫn là bỏ trống; nhưng chỗ đó nay là CÂU KHÁC thì không được nói bạn bỏ trống nó.
    const trong = !khacCau && q.kind === 'MCQ' && Array.isArray(x.selected) && !x.selected.length;
    if (mat && !trong) return khongChac();

    if (q.kind !== 'MCQ' || (x.kind && x.kind !== 'MCQ')) {
      if (q.kind !== (x.kind ?? q.kind)) return khongChac();
      return { per: { ...x, questionId: q.id }, traLoi: answers[String(x.questionId)] ?? null, tinhTrang: 'DUNG', suaDapAn };
    }
    const goc = Array.isArray(x.selected) ? x.selected.map(Number) : ((answers[String(x.questionId)] as number[] | undefined) ?? []);
    const chon = ax ? goc.map((y) => ax![y]).sort((a, b) => a - b) : goc;
    if (chon.some((y) => !Number.isInteger(y) || y < 0 || y >= chuoiPA(q.options).length)) return khongChac();
    if (chon.length && x.correct !== undefined && cungBo(chon, q.correctIndexes) !== x.correct && !suaDapAn) { lech = true; return khongChac(); }
    return { per: { ...x, questionId: q.id, selected: chon }, traLoi: chon.length ? chon : (answers[String(x.questionId)] ?? null), tinhTrang: 'DUNG', suaDapAn };
  });
  // Ghép theo thứ tự mà có câu không khớp ngoài lịch sử ⇒ giả định "cùng một đề" sai: bỏ cả lượt, không hiện nửa đúng nửa đoán.
  if (!conMa && lech) return cau.map(khongChac);
  return ra;
}

// ── Ảnh chụp đề ───────────────────────────────────────────────────────
type CauDayDu = {
  id: number; kind: string; sortOrder: number; points: unknown; prompt: string; imageUrl: string | null; options: unknown; correctIndexes: number[];
  explanation: string | null; language: string | null; starterCode: string | null; sampleSolution: string | null; expectedOutput: string | null;
  rubric: unknown; speakingPrompts: unknown; sectionId: number | null;
};

/** Những gì trang xem lại cần, đúng như lúc chấm. */
export const chupDe = (questions: CauDayDu[]) => questions.map((q) => ({
  id: q.id, kind: q.kind, sortOrder: q.sortOrder, points: Number(q.points ?? 0), prompt: q.prompt, imageUrl: q.imageUrl, options: q.options ?? null,
  correctIndexes: q.correctIndexes ?? [], explanation: q.explanation, language: q.language, starterCode: q.starterCode, sampleSolution: q.sampleSolution,
  expectedOutput: q.expectedOutput, rubric: q.rubric ?? null, speakingPrompts: q.speakingPrompts ?? null, sectionId: q.sectionId,
}));

/**
 * Câu để hiện cho lượt có ảnh chụp: đề còn y nguyên phần đã chấm thì dùng bản mới nhất (lời giải có thể đã được viết rõ
 * hơn), đã đổi thì dùng ảnh chụp và gắn `banCu`. `conCau` = câu còn trong đề (lưu sổ tay, bình luận được).
 */
export function dungAnhChup<T extends CauDayDu>(chup: unknown, hienTai: T[]): Array<{ q: CauDayDu; banCu: boolean; conCau: boolean }> | null {
  if (!Array.isArray(chup) || !chup.length) return null;
  const theoMa = new Map(hienTai.map((q) => [q.id, q]));
  return (chup as CauDayDu[]).map((c) => {
    const nay = theoMa.get(c.id);
    return nay && vanTay(nay) === vanTay(c) ? { q: nay, banCu: false, conCau: true } : { q: c, banCu: true, conCau: !!nay };
  });
}
