/**
 * CÂU NÂNG CAO NGOÀI ĐỀ — nhãn ghi ngay đầu câu hỏi quiz (quizData không có trường nhãn riêng):
 *   "Beyond FER202: …|||Nâng cao, ngoài đề FER202: …"
 * Người ôn đúng đề của môn không phải trả lời được các câu này, nên chúng không tính vào mốc 80% của chứng nhận.
 * Đây là chỗ DUY NHẤT nhận nhãn. Phần điểm hiện cho người học ở trang quiz vẫn tính mọi câu.
 */
import { chamBaiNop, vanTayDe } from './nopQuiz.js';

const MA_MON = '[A-Za-z]{2,4}\\d{3}[a-z]?';
const NHAN = new RegExp(`^\\s*(?:Beyond\\s+${MA_MON}|Nâng cao,\\s*ngoài đề(?:\\s+${MA_MON})?)\\s*:`, 'iu');

/** Có nhãn ở ĐẦU một trong hai vế ngôn ngữ. Nhắc tới nhãn ở giữa câu thì không tính. */
export const laCauNangCao = (question: unknown): boolean =>
  typeof question === 'string' && question.normalize('NFC').split('|||').some((ve) => NHAN.test(ve));

type Cau = { id?: unknown; question?: unknown };
/** Đề chỉ còn câu trong môn. Không có câu nâng cao ⇒ trả đúng đề cũ. Mã câu mặc định (q1, q2…) chốt TRƯỚC khi lọc. */
export function boCauNangCao(quizData: unknown): unknown {
  const ds = (quizData as { questions?: unknown } | null)?.questions;
  if (!Array.isArray(ds) || !ds.some((c) => laCauNangCao((c as Cau | null)?.question))) return quizData;
  return { ...(quizData as object), questions: ds.map((c, i) => ({ ...(c as Cau), id: (c as Cau).id ?? `q${i + 1}` })).filter((c) => !laCauNangCao(c.question)) };
}

export interface LuotLam { deHash: string; answers: unknown; correct: number | null; total: number | null }
/**
 * Điểm xét chứng nhận của một bài quiz: số câu trong môn và tỉ lệ đúng tốt nhất (0–1).
 * Lượt làm trên đề cũ (vân tay khác) không chấm lại được vì câu có thể đã đổi ⇒ giữ tỉ lệ máy chủ đã ghi lúc nộp.
 */
export function diemXet(quizData: unknown, luot: LuotLam[]): { soCau: number; tot: number } {
  const loi = boCauNangCao(quizData); const chamLai = loi !== quizData; const van = chamLai ? vanTayDe(quizData) : '';
  const soCau = chamBaiNop(loi, {}).total;
  const tot = luot.reduce((m, l) => {
    const d = chamLai && l.deHash === van ? chamBaiNop(loi, l.answers) : { correct: l.correct ?? 0, total: l.total ?? 0 };
    return Math.max(m, d.total ? d.correct / d.total : 0);
  }, 0);
  return { soCau, tot };
}
