/**
 * Điểm tổng của phiên nói lên điều gì (WEB-24).
 * `CHAM` = mọi câu đã trả lời đều được AI chấm hoặc là trắc nghiệm ⇒ là điểm.
 * `PHU_Y` = có câu tự luận chỉ được máy dò thuật ngữ ⇒ chỉ là MỨC PHỦ Ý so với đáp án mẫu: diễn đạt khác thì thấp dù đúng,
 * nêu đủ thuật ngữ mà lập luận sai vẫn cao. Không xếp loại, không đề xuất tuyển, không nói "0 lỗi kiến thức".
 */
export type KieuDiem = 'CHAM' | 'PHU_Y';
export function kieuDiem(turns: Array<{ userAnswer: string | null; turnScore: unknown; question?: { type: string } | null }>): KieuDiem {
  return turns.some((t) => t.userAnswer?.trim() && t.question?.type !== 'MCQ' && (t.turnScore as { final?: number | null } | null)?.final == null) ? 'PHU_Y' : 'CHAM';
}

/** Người học có thật sự tự chấm câu này không (trắc nghiệm và câu bỏ qua phần tự chấm thì không). */
export const daTuCham = (selfScore: unknown, laMcq: boolean): boolean =>
  !laMcq && Object.keys((selfScore as { ratings?: Record<string, number> } | null)?.ratings ?? {}).length > 0;
