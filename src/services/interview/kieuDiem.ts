/**
 * Điểm tổng của phiên nói lên điều gì (WEB-24).
 * `CHAM` = mọi câu đã trả lời đều được AI chấm hoặc là trắc nghiệm ⇒ là điểm.
 * `PHU_Y` = có câu tự luận chỉ được máy DÒ TỪ. Dò từ không đo được đúng hay sai: câu nói ngược hoàn toàn mà đủ thuật ngữ
 * từng ra 85%, cao hơn hai câu đúng (62%, 42%). Nên phiên kiểu này KHÔNG hiện bất cứ con số nào do máy tính ra: chỉ có
 * danh sách ý đã nhắc / chưa thấy, đáp án mẫu, và điểm do người học tự cho.
 */
export type KieuDiem = 'CHAM' | 'PHU_Y';

export interface LuotKieu { userAnswer: string | null; turnScore: unknown; question?: { type: string } | null }

/** Câu tự luận đã trả lời mà AI không chấm ⇒ máy chỉ dò từ. */
export const chiDoTu = (t: LuotKieu): boolean =>
  !!t.userAnswer?.trim() && t.question?.type !== 'MCQ' && (t.turnScore as { final?: number | null } | null)?.final == null;

export function kieuDiem(turns: LuotKieu[]): KieuDiem {
  return turns.some(chiDoTu) ? 'PHU_Y' : 'CHAM';
}

/** Người học có thật sự tự chấm câu này không (trắc nghiệm và câu bỏ qua phần tự chấm thì không). */
export const daTuCham = (selfScore: unknown, laMcq: boolean): boolean =>
  !laMcq && Object.keys((selfScore as { ratings?: Record<string, number> } | null)?.ratings ?? {}).length > 0;

/** Trung bình các câu người học TỰ CHẤM; null khi chưa tự chấm câu nào. Tính từ các câu nên phiên cũ cũng đúng. */
export function diemTuCham(turns: Array<LuotKieu & { selfScore?: unknown }>): number | null {
  const ds = turns.filter((t) => daTuCham(t.selfScore, t.question?.type === 'MCQ'))
    .map((t) => (t.selfScore as { score?: number }).score).filter((x): x is number => Number.isFinite(x));
  return ds.length ? Math.round(ds.reduce((a, b) => a + b, 0) / ds.length) : null;
}

/** Bỏ số của máy khỏi câu chỉ được dò từ, giữ danh sách ý. `null` thì app cũ hiện "—". */
export function boSoCuaMay<D, T>(t: LuotKieu, det: D, ts: T): { det: D; ts: T } {
  if (!chiDoTu(t)) return { det, ts };
  return { det: det ? { ...det, score: null, grade: null } : det, ts: ts ? { ...ts, deterministic: null, divergence: null } : ts };
}

/** Lời khuyên cho phiên chỉ được dò từ: việc cần làm, không có con số. */
export function loiKhuyenDoTu(en: boolean, coTheNguoc: number, chuaTuCham: number): string {
  const ds = [en
    ? 'The machine only looks for words from the model answer. It cannot tell whether an answer is right, so there is no machine score. Read each model answer next to yours: a point you made in other words counts.'
    : 'Máy chỉ dò từ trong đáp án mẫu, không biết câu trả lời đúng hay sai, nên không có điểm của máy. Đọc đáp án mẫu cạnh câu của bạn: ý nào đã nói bằng cách khác thì vẫn tính.'];
  if (coTheNguoc) ds.push(en
    ? `Start with the ${coTheNguoc} spot(s) that may contradict the model answer. The machine can be wrong here, and it misses many contradictions.`
    : `Xem trước ${coTheNguoc} chỗ có thể ngược với đáp án mẫu. Máy có thể báo nhầm, và cũng bỏ sót nhiều chỗ ngược khác.`);
  if (chuaTuCham) ds.push(en ? `Then score yourself on the ${chuaTuCham} question(s) you have not rated.` : `Sau đó tự chấm ${chuaTuCham} câu bạn chưa chấm.`);
  return ds.join('\n\n');
}
