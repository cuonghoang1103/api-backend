/**
 * Ghi câu trả lời gia sư ra chỗ NGƯỜI KHÁC đọc được: cache câu mẫu (`lesson_ai_answers`) và "Câu hỏi thường gặp" (`lesson_tutor_asks`).
 * `db` thay được để kiểm luật ghi mà không cần Postgres.
 */
import { prisma } from '../config/database.js';
import type { TutorAskOpts } from './courseTutor.service.js';

type Db = Pick<typeof prisma, 'lessonAiAnswer' | 'lessonTutorAsk' | 'codeExerciseTutorAsk' | '$transaction'>;

/** Mỗi câu mẫu được ghi đè tối đa một lần trong khoảng này: bấm "Hỏi lại mới" liên tục thì người bấm vẫn có câu mới, kho không đổi theo. */
export const NGHI_GHI_DE_MS = 10 * 60_000;

/** Ghi cache câu mẫu. Lỗi ghi KHÔNG được làm hỏng câu trả lời người dùng vừa nhận. Trả `true` khi có ghi. */
export async function ghiCache(lessonId: number, cacheKey: string, lang: string, answer: string, luc = Date.now(), db: Db = prisma): Promise<boolean> {
  try {
    // Điều kiện thời gian nằm ngay trong lệnh UPDATE ⇒ hai người bấm cùng lúc thì chỉ một người ghi được.
    const { count } = await db.lessonAiAnswer.updateMany({
      where: { lessonId, cacheKey, lang, updatedAt: { lt: new Date(luc - NGHI_GHI_DE_MS) } }, data: { answer },
    });
    if (count) return true;
    await db.lessonAiAnswer.create({ data: { lessonId, cacheKey, lang, answer } });
    return true;
  } catch { return false; } // thường là trùng khoá: đã có bản mới ghi chưa đủ 10 phút
}

/**
 * Lượt hỏi này được ghi vào "Câu hỏi thường gặp" tới mức nào?
 *  - `khong`: prompt có chữ hoặc ảnh do client gửi ngoài câu hỏi (lịch sử, ảnh, đề quiz, tên đoạn, mã bộ slide không có trong bài).
 *    Người đọc mục chung chỉ thấy câu hỏi, không thấy phần bị cài thêm đó.
 *  - `them`: chỉ kèm mốc (giây đang xem, đoạn, slide có thật) — chữ trong prompt vẫn lấy từ bài, nhưng câu trả lời chỉ đúng cho mốc ấy
 *    ⇒ ghi nếu câu hỏi chưa có, không đè.
 *  - `de`: câu hỏi đứng một mình ⇒ bản mới đè bản cũ.
 */
export type MucLuu = 'khong' | 'them' | 'de';
export function mucLuuFaq(o: Pick<TutorAskOpts, 'history' | 'images' | 'quizContext' | 'doan' | 'slide' | 'phuDeGiay'>): MucLuu {
  if (o.history?.length || o.images?.length || o.quizContext?.length || o.doan?.ten || (o.slide && !o.slide.goc)) return 'khong';
  return o.doan || o.slide || o.phuDeGiay != null ? 'them' : 'de';
}

/**
 * Lưu lại một lượt hỏi gia sư, để người sau đọc được ở mục "Câu hỏi thường gặp".
 *
 * Chạy ở MÁY CHỦ chứ không để client gọi thêm một route "lưu": web và app
 * desktop dùng chung component nhưng đi qua hai đường mạng khác nhau, và một
 * bên quên gọi thì lịch sử thủng mà không ai biết.
 *
 * KHÔNG CẮT chữ. Câu trả lời gia sư bị cắt giữa chừng còn tệ hơn không lưu —
 * người đọc không biết phần thiếu nằm ở đâu. Cột là `TEXT`.
 *
 * Nuốt lỗi có chủ đích: ghi hỏng KHÔNG được làm hỏng câu trả lời người dùng
 * vừa nhận. Họ đã có câu trả lời trên màn hình rồi.
 */
export async function luuLuotHoi(
  lessonId: number, userId: number, question: string, kq: { answer: string; english: boolean; mucLuu: MucLuu }, db: Db = prisma,
): Promise<void> {
  const q = question.trim();
  const a = (kq.answer ?? '').trim();
  if (!q || !a || kq.mucLuu === 'khong') return;
  const lang = kq.english ? 'en' : 'vi';
  try {
    if (kq.mucLuu === 'them') {
      if (await db.lessonTutorAsk.findFirst({ where: { lessonId, question: q, lang }, select: { id: true } })) return;
      await db.lessonTutorAsk.create({ data: { lessonId, userId, question: q, answer: a, lang } });
      return;
    }
    /* MỘT dòng cho mỗi (bài, câu hỏi, ngôn ngữ) — bản mới đè bản cũ.
     *
     * Vì sao cần: cùng một câu được ghi từ HAI chỗ. Đường SSE ghi khi chảy
     * xong, và khi SSE hỏng trước lúc nhả chữ thì client rơi về `/ai/ask` —
     * đường đó cũng ghi. Đo thật trên production 08/09/2026: bài 777 có hai
     * dòng giống hệt nhau, cách nhau vài giây.
     *
     * Đè chứ không bỏ qua: bấm "Hỏi lại mới" là người dùng nói câu cũ chưa
     * đạt, nên thứ đọng lại phải là bản mới nhất. */
    await db.$transaction([
      db.lessonTutorAsk.deleteMany({ where: { lessonId, question: q, lang } }),
      db.lessonTutorAsk.create({ data: { lessonId, userId, question: q, answer: a, lang } }),
    ]);
  } catch { /* xem chú thích trên */ }
}

/** Bản Code Lab của `luuLuotHoi`, cùng luật: có lịch sử thì không lưu, câu đứng một mình thì bản mới đè bản cũ. Bài giảng kèm trong prompt là
 *  của máy chủ nên không tính là chữ client gửi. */
export async function luuLuotHoiCodeLab(
  exerciseId: number, userId: number, question: string, kq: { answer: string; mucLuu: MucLuu }, db: Db = prisma,
): Promise<void> {
  const q = question.trim();
  const a = (kq.answer ?? '').trim();
  if (!q || !a || kq.mucLuu !== 'de') return;
  try {
    await db.$transaction([
      db.codeExerciseTutorAsk.deleteMany({ where: { exerciseId, question: q } }),
      db.codeExerciseTutorAsk.create({ data: { exerciseId, userId, question: q, answer: a } }),
    ]);
  } catch { /* ghi hỏng thì thôi, người dùng đã có câu trả lời */ }
}
