/**
 * ============================================================
 * CuongMini — AI đồng hành khi thi (Pro only)
 * ============================================================
 *
 * "Start Exam with CuongMini" mở một attempt với `aiAssisted=true`. Trong lúc
 * làm bài, mỗi câu có 3 gợi ý dựng sẵn (làm sao/nhớ sao/kiến thức gì) + chat
 * tự do + nút "Hiện đáp án". Model chính đi cổng rambo riêng của người dùng
 * (purpose 'exam_tutor', xem gateway.ts) — họ xác nhận rõ dùng thoải mái,
 * không lo phí. Có dự phòng tự động sang gpt-5.6-sol qua modelapi.vn (purpose
 * 'chat_max') khi rambo lỗi, và cho chọn tay qua `provider`.
 *
 * Không lưu hội thoại — giống course_tutor, frontend gửi kèm `history`.
 * "Hiện đáp án" KHÔNG gọi AI — tra thẳng correctIndexes/explanation đã có sẵn
 * trên ExamQuestion, rẻ và không cần đợi.
 *
 * HAI LỐI VÀO, MỘT GIA SƯ (22/09/2026):
 *   • Phòng thi — có `attemptId`, ngữ cảnh nạp qua lượt thi (loadAiAssistedContext).
 *   • Luyện chương ở Academy (`ChapterQuiz`) — KHÔNG có attempt: câu hỏi được
 *     phục vụ thẳng từ /exams/practice/by-section, nên ngữ cảnh nạp theo
 *     questionId (loadPracticeContext). Cùng cache (bình luận CuongMini theo
 *     câu), nên ai đã hỏi một chip ở Phòng thi thì người luyện chương nhận
 *     ngay câu trả lời đó, và ngược lại.
 */
import { chuanDeAnh, kemChuTrongAnh } from './exam/deAnh.js';
import { biAn } from './exam/deAn.js';
import { luuLuotHoi } from './exam/lichSuHoi.js';
import { chanCauDangThi } from './exam/khoaDeDangThi.js';
import { themTraiDapAn } from './exam/traiDapAn.js';
import type { PaperFe } from './exam/moPhong.js';
import { giaiMaThucThe, RE_THE_HTML } from '../utils/boTheHtml.js';
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { llmComplete, checkTokenQuota, isAiAvailable, aiOffReason, circuitReopensInMs, HUY_NOI_BO, tatTranToken } from './interview/llm/index.js';
import { isProEffective } from './pro.service.js';
import { logger } from '../utils/logger.js';
import { baoRamboHong, congAgent, endpointFor } from './llm/gateway.js';
import { batDauLuot, laAdminMien, uocToken } from './llm/giuCho.js';
import { postAiAnswerComment, findCachedAiAnswer, khoaDungLai } from './examComment.service.js';
import { hoiVeOpenAi } from './cuongMini/hangKhac.js';

const MAX_QUESTION = 1500;
const MAX_HISTORY = 12;

export interface TutorMessage { role: 'user' | 'assistant'; content: string }
export type TutorMode =
  | 'how_to_solve' | 'how_to_remember' | 'knowledge'
  | 'why_others_wrong' | 'similar_example' | 'common_mistakes' | 'summary_rule'
  | 'translate' | 'hint'
  | 'free_qa';
export type TutorProvider = 'opus' | 'sol';

/** Mọi mode hợp lệ — route dùng để lọc `req.body.mode` trước khi tin nó. */
export const TUTOR_MODES: readonly TutorMode[] = [
  'how_to_solve', 'how_to_remember', 'knowledge',
  'why_others_wrong', 'similar_example', 'common_mistakes', 'summary_rule',
  'translate', 'hint', 'free_qa',
];

/**
 * Đọc mode từ body một cách an toàn.
 *
 * ⚠️ Không ép kiểu mù (`as TutorMode`): một mode lạ lọt vào thì
 * `MODE_INSTRUCTION[mode]` là `undefined`, lượt cuối gửi cho model thành
 * RỖNG, và lỗi chỉ hiện ra ở cổng LLM dưới dạng một câu khó hiểu.
 */
export function docTutorMode(x: unknown): TutorMode {
  return (TUTOR_MODES as readonly string[]).includes(String(x)) ? (x as TutorMode) : 'free_qa';
}

export interface ExamTutorAskOpts {
  userId: number;
  /** Có ⇒ hỏi trong một lượt thi (Phòng thi). Không có ⇒ đang LUYỆN CHƯƠNG ở
   *  Academy, ngữ cảnh nạp theo `questionId` — xem loadPracticeContext(). */
  attemptId?: number;
  questionId: number;
  mode: TutorMode;
  /** Bắt buộc khi mode === 'free_qa'. */
  question?: string;
  history?: TutorMessage[];
  /** Ngôn ngữ trả lời. Mặc định tiếng Việt kèm thuật ngữ tiếng Anh. */
  lang?: 'vi' | 'en';
  /** Bỏ trống = tự động (opus trước, lỗi thì lùi về sol). Chọn tay thì gọi thẳng. */
  provider?: TutorProvider;
  /**
   * Vé cổng Claude chính hãng (17/10/2026). Rambo hỏng ⇒ có vé (hoặc admin)
   * thì chạy model cao chính hãng tương đương, không thì CuongMini Free.
   */
  congAnthropicVe?: unknown;
  /** Người hỏi đóng trang ⇒ dừng gọi AI, trả làn cho câu hỏi sau. */
  signal?: AbortSignal;
  /** Phải xếp hàng sau câu trước (`true`), rồi tới lượt (`false`). */
  onCho?: (dangCho: boolean) => void;
}

export async function assertPro(userId: number) {
  if (!(await isProEffective(userId))) {
    throw new AppError('CuongMini là tính năng Pro.', 403);
  }
}

export async function assertAiReady(userId: number) {
  if (!isAiAvailable('exam')) {
    const reason = aiOffReason('exam');
    throw new AppError(
      reason === 'circuit'
        ? `AI đang nghỉ sau vài lỗi cổng — mở lại sau khoảng ${Math.ceil(circuitReopensInMs('exam') / 1000)}s.`
        : reason === 'static'
          ? 'AI đang tắt trên máy chủ này (FORCE_STATIC_MODE).'
          : 'Dịch vụ AI chưa được cấu hình trên máy chủ này.',
      400,
    );
  }
  if (!(await checkTokenQuota(userId))) {
    throw new AppError('Hôm nay bạn đã dùng hết hạn mức AI, sáng mai có lại.', 400);
  }
}

/** Bóc HTML về text thuần cho ngữ cảnh. */
function plain(html: string | null | undefined, cap = 6000): string {
  return giaiMaThucThe(String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|li|h[1-6]|pre|tr|div)>/gi, '\n')
    .replace(RE_THE_HTML, ' '))
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, cap);
}

/** Attempt của đúng user, đang làm dở, đã bật CuongMini + câu hỏi thuộc đúng đề. */
async function loadAiAssistedContext(attemptId: number, questionId: number, userId: number) {
  const r = await napLuotAi(attemptId, questionId, userId);
  await chanCauDangThi(userId, r.question);
  return r;
}
async function napLuotAi(attemptId: number, questionId: number, userId: number) {
  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: {
      exam: {
        include: { questions: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] }, course: { select: { courseCode: true } } },
      },
    },
  });
  if (!attempt || attempt.userId !== userId) throw new AppError('Không tìm thấy bài thi.', 404);
  // Mọi lượt không tính giờ là phòng ôn: hỏi được. Đang thi tính giờ thì không.
  if (!attempt.aiAssisted && attempt.expiresAt) throw new AppError('Bài thi này chưa bật CuongMini.', 403);
  if (attempt.status !== 'IN_PROGRESS') throw new AppError('Bài thi đã nộp, không thể hỏi CuongMini nữa.', 400);
  // Đề trộn học cùng CuongMini: câu nằm trong ảnh chụp đề của lượt, không phải trong đề neo.
  const giay = attempt.paper as unknown as PaperFe | null;
  if (giay) {
    const i = giay.loai === 'FE' ? giay.cau.findIndex((q) => q.id === questionId) : -1;
    if (i < 0) throw new AppError('Không tìm thấy câu hỏi.', 404);
    const c = giay.cau[i];
    const cau = {
      id: c.id, examId: c.deId ?? attempt.examId, sortOrder: i, kind: 'MCQ', prompt: c.prompt, imageUrl: c.imageUrl, options: c.options as unknown, correctIndexes: c.correctIndexes, explanation: c.explanation,
      language: null, starterCode: null, sampleSolution: null, expectedOutput: null, rubric: null as unknown, sectionId: /^s\d+$/.test(c.nhom) ? Number(c.nhom.slice(1)) : null,
    };
    const vt = attempt.exam.questions.findIndex((q) => q.id === c.id);
    const [question] = await themTraiDapAn(attempt.exam.courseId, userId, [c.chiAnh ? kemChuTrongAnh(cau, attempt.exam.course?.courseCode, giay.deThat?.code, vt >= 0 ? vt : i) : cau]);
    return { attempt, question, courseLabel: attempt.exam.course?.courseCode || attempt.exam.title };
  }
  const de = chuanDeAnh(attempt.exam, attempt.exam.course?.courseCode);
  const viTri = de.questions.findIndex((q) => q.id === questionId);
  if (viTri < 0) throw new AppError('Không tìm thấy câu hỏi.', 404);
  // Câu chỉ có ảnh: AI không nhìn ảnh, nên đưa chữ đã đọc sẵn từ trang đề.
  const [question] = await themTraiDapAn(attempt.exam.courseId, userId, [kemChuTrongAnh(de.questions[viTri], attempt.exam.course?.courseCode, attempt.exam.code, viTri)]);
  return { attempt, question, courseLabel: attempt.exam.course?.courseCode || attempt.exam.title };
}

/**
 * Câu hỏi khi LUYỆN CHƯƠNG — không có lượt thi nào đứng sau.
 *
 * Chỉ nhận câu ĐÃ GÁN CHƯƠNG (`sectionId`): đó đúng là tập câu mà
 * `/exams/practice/by-section` đã trả nguyên đề + đáp án + giải thích cho mọi
 * tài khoản đăng nhập. Câu chưa gán chương thì chỉ hỏi được qua lượt thi, như
 * trước — lối này không mở rộng thêm thứ gì người học chưa thấy được.
 */
export async function loadPracticeContext(questionId: number, userId: number) {
  if (!Number.isInteger(questionId) || questionId <= 0) throw new AppError('Không tìm thấy câu hỏi.', 404);
  const question = await prisma.examQuestion.findUnique({
    where: { id: questionId },
    include: { exam: { select: { id: true, courseId: true, source: true, title: true, isPublished: true, course: { select: { courseCode: true } } } } },
  });
  // Đề chưa công bố hoặc đang ẩn: câu đã gán chương cũng chưa được đưa ra luyện.
  if (!question || question.sectionId == null || !question.exam.isPublished || await biAn(question.exam)) throw new AppError('Không tìm thấy câu hỏi.', 404);
  await chanCauDangThi(userId, question);
  const [kem] = await themTraiDapAn(question.exam.courseId, userId, [question]);
  return { question: kem, courseLabel: question.exam.course?.courseCode || question.exam.title };
}

/** "Hiện đáp án" — KHÔNG gọi AI, tra thẳng dữ liệu đã có. Mở cho mọi tài
 * khoản (CuongMini không còn Pro-only, chỉ chat/hỏi AI mới cần Pro).
 * MCQ (FE) → correctIndexes/explanation. CODE/WRITE/SPEAK (PE, hoặc câu
 * lập trình chèn trong đề FE) → lời giải mẫu/tiêu chí chấm, KHÔNG có
 * correctIndexes (rỗng thay vì undefined để FE không phải null-check thêm
 * kiểu dữ liệu). */
export async function revealAnswer(attemptId: number, questionId: number, userId: number) {
  const { question } = await loadAiAssistedContext(attemptId, questionId, userId);
  return {
    kind: question.kind,
    correctIndexes: question.correctIndexes,
    explanation: question.explanation,
    sampleSolution: question.sampleSolution,
    expectedOutput: question.expectedOutput,
    rubric: question.rubric as Array<{ criterion?: string; maxScore?: number }> | null,
  };
}

// Đếm từ trùng giữa đề bài và tên bài học (chỉ từ tiếng Anh ≥4 ký tự — tên
// bài luôn có phần EN, thuật ngữ kỹ thuật cũng ổn định hơn phần dịch VI) để
// chọn ĐÚNG bài trong chương thay vì luôn lấy bài đầu tiên. Không gọi AI —
// endpoint này phải trả ngay, và một câu hỏi chỉ khớp 1 chương chứ chưa từng
// được phân loại tới TỪNG bài, nên đây là cách tốt nhất có sẵn dữ liệu.
function scoreLessonMatch(questionWords: Set<string>, lessonTitle: string): number {
  const words = (lessonTitle.toLowerCase().match(/[a-z0-9]{4,}/g) || []);
  let score = 0;
  for (const w of words) if (questionWords.has(w)) score++;
  return score;
}

/**
 * "Bài này học ở bài nào trong Academy?" — KHÔNG gọi AI, tra thẳng
 * ExamQuestion.sectionId (đã gán sẵn bằng scripts/exam-classify-chapters.mjs,
 * xem prisma/schema.prisma). Trả về link THẬT tới bài học khớp nhất trong
 * chương đó — không để AI tự bịa URL/tên bài, một chữ sai là link chết.
 * question.sectionId chưa được gán (script phân loại chưa chạy tới câu này)
 * → trả null, panel tự ẩn link, không báo lỗi.
 */
export async function getRelatedLesson(attemptId: number, questionId: number, userId: number) {
  const { question } = await loadAiAssistedContext(attemptId, questionId, userId);
  if (!question.sectionId) return null;

  const section = await prisma.courseSection.findUnique({
    where: { id: question.sectionId },
    select: {
      title: true,
      course: { select: { slug: true, title: true } },
      lessons: {
        where: { isPublished: true },
        orderBy: { sortOrder: 'asc' },
        select: { id: true, title: true },
      },
    },
  });
  if (!section || !section.lessons.length) return null;

  const qWords = new Set(plain(question.prompt).toLowerCase().match(/[a-z0-9]{4,}/g) || []);
  let lesson = section.lessons[0];
  let best = -1;
  for (const l of section.lessons) {
    const s = scoreLessonMatch(qWords, l.title);
    if (s > best) { best = s; lesson = l; }
  }

  return {
    sectionTitle: section.title,
    courseTitle: section.course.title,
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    url: `/courses/${section.course.slug}/learn?lessonId=${lesson.id}`,
  };
}

const MODE_INSTRUCTION: Record<TutorMode, string> = {
  how_to_solve: 'Học viên hỏi "Câu này làm như nào?" — hướng dẫn CÁCH GIẢI từng bước, dẫn tới đáp án đúng nhưng đừng chỉ đọc chữ cái, giải thích LOGIC.',
  how_to_remember: 'Học viên hỏi "Câu này nhớ như nào?" — đưa mẹo/liên tưởng/quy tắc ngắn gọn giúp nhớ lâu, không lặp lại toàn bộ đề bài.',
  knowledge: 'Học viên hỏi "Câu này kiến thức là gì?" — giải thích khái niệm/kiến thức nền câu hỏi đang kiểm tra, có ví dụ khác ngoài đề nếu giúp hiểu rõ hơn.',
  why_others_wrong: 'Học viên hỏi "Vì sao các đáp án khác sai?" — giải thích RÕ TỪNG phương án sai vì sao sai (không chỉ nói "sai"), phân biệt với đáp án đúng.',
  similar_example: 'Học viên hỏi "Cho ví dụ tương tự để luyện thêm" — tự nghĩ ra 1-2 câu hỏi TƯƠNG TỰ (cùng dạng, cùng kiến thức nhưng số liệu/tình huống khác), kèm đáp án + giải thích ngắn, để học viên tự luyện.',
  common_mistakes: 'Học viên hỏi "Lỗi hay gặp khi làm câu này?" — nêu những NHẦM LẪN/BẪY phổ biến học viên hay mắc với dạng câu này (kể cả nếu chưa chắc lỗi cụ thể của học viên này, hãy nói lỗi PHỔ BIẾN của dạng câu tương tự) và cách tránh.',
  summary_rule: 'Học viên hỏi "Tóm tắt công thức/quy tắc liên quan" — liệt kê ngắn gọn công thức/quy tắc/cú pháp cốt lõi cần nhớ để làm được dạng câu này, dạng gạch đầu dòng dễ ôn lại.',
  // Hai mode dưới dành cho lúc học viên CÓ THỂ CHƯA trả lời (luyện chương chấm
  // từng câu ngay) — nên cả hai đều cấm nói đáp án. Và câu trả lời được cache
  // dùng chung cho mọi người, nên lộ đáp án ở đây là lộ cho tất cả.
  translate: 'Học viên chưa vững tiếng Anh và bấm "Dịch đề sang tiếng Việt". Dịch TRỌN đề và TỪNG phương án (giữ nhãn A, B, C…) sang tiếng Việt tự nhiên, giữ thuật ngữ chuyên ngành tiếng Anh trong ngoặc. Sau đó thêm mục **Từ khoá cần biết**: 3–6 thuật ngữ tiếng Anh quan trọng nhất trong đề, mỗi từ kèm nghĩa tiếng Việt và một câu giải thích ngắn. TUYỆT ĐỐI KHÔNG nói phương án nào đúng và không gợi ý đáp án — học viên có thể chưa làm câu này. Trình bày gọn, không giảng thêm ngoài phần dịch và từ khoá.',
  hint: 'Học viên bấm "Gợi ý (chưa lộ đáp án)" — họ CHƯA trả lời và muốn tự làm. Đưa 2–3 gợi ý dẫn dắt, xếp từ nhẹ tới rõ hơn: câu hỏi đang kiểm tra khái niệm gì, từ khoá nào trong đề là mấu chốt, cách loại trừ phương án. TUYỆT ĐỐI KHÔNG nêu chữ cái của đáp án đúng, không nhắc lại nguyên văn nội dung đáp án đúng, không kết luận phương án nào đúng hay sai. Ngắn gọn (dưới 150 từ), kết thúc bằng lời mời học viên tự chọn.',
  free_qa: 'Học viên hỏi tự do về câu này — trả lời đúng trọng tâm câu hỏi của họ.',
};

type TutorQuestion = {
  sortOrder: number; kind: string; prompt: string; options: unknown; correctIndexes: number[]; explanation: string | null;
  language: string | null; starterCode: string | null; sampleSolution: string | null; expectedOutput: string | null; rubric: unknown;
};

/**
 * `luyen` = đang luyện chương ở Academy. Khi đó KHÔNG ghi số câu: số thứ tự
 * trong đề gốc (`sortOrder`) khác hẳn số câu người học đang thấy (bộ 10 câu
 * ngẫu nhiên đánh số lại từ 1), và gia sư mà nói "câu 37" trong khi màn hình
 * ghi "Câu 3" thì người học tưởng nó trả lời nhầm câu.
 *
 * `kemDapAn = false` cho lượt "Dịch đề" và "Gợi ý" (QUIZLO2212): người học chưa trả lời, câu trả lời lại được lưu dùng chung cho
 * mọi người — thứ model không có thì không lộ được.
 */
export function buildQuestionBlock(q: TutorQuestion, luyen = false, kemDapAn = true): string {
  /* Nhãn đầu khối: "CÂU ĐANG THI (câu 5, dạng CODE):" ở Phòng thi, "CÂU HỌC
     VIÊN ĐANG LUYỆN (dạng CODE):" khi luyện chương. `chiTiet` là phần trong
     ngoặc, bỏ trống thì không in ngoặc. */
  const nhan = (chiTiet: string[]) => {
    const phan = luyen ? chiTiet : [`câu ${q.sortOrder + 1}`, ...chiTiet];
    return `${luyen ? 'CÂU HỌC VIÊN ĐANG LUYỆN' : 'CÂU ĐANG THI'}${phan.length ? ` (${phan.join(', ')})` : ''}:`;
  };
  if (q.kind !== 'MCQ') {
    // CODE/WRITE/SPEAK — không có correctIndexes, ngữ cảnh dựa trên lời giải
    // mẫu + tiêu chí chấm (author đã viết sẵn, đáng tin như MCQ dùng
    // correctIndexes).
    const rubricList = Array.isArray(q.rubric)
      ? (q.rubric as Array<{ criterion?: string; maxScore?: number }>)
        .map((r) => `  - ${plain(r?.criterion, 200)} (${r?.maxScore ?? '?'} điểm)`).join('\n')
      : '';
    const parts = [nhan([`dạng ${q.kind}`, ...(q.language ? [`ngôn ngữ ${q.language}`] : [])]), plain(q.prompt, 3000)];
    if (q.starterCode) parts.push(`Starter code:\n${plain(q.starterCode, 1500)}`);
    if (q.expectedOutput) parts.push(`Output mong đợi:\n${plain(q.expectedOutput, 800)}`);
    if (rubricList && kemDapAn) parts.push(`Tiêu chí chấm:\n${rubricList}`);
    if (q.sampleSolution && kemDapAn) parts.push(`Lời giải mẫu (đã có sẵn, dùng để hướng dẫn/gợi ý — chỉ đưa nguyên văn khi học viên xin xem đáp án, còn lại thì giảng giải chứ đừng chỉ dán code):\n${plain(q.sampleSolution, 2500)}`);
    if (q.explanation && kemDapAn) parts.push(`Giải thích thêm: ${plain(q.explanation, 1000)}`);
    return parts.join('\n\n');
  }
  const opts = Array.isArray(q.options)
    ? (q.options as Array<{ text?: string }>).map((o, i) => `  ${String.fromCharCode(65 + i)}. ${plain(o?.text, 400)}`).join('\n')
    : '';
  if (!kemDapAn) return `${nhan([])}\n${plain(q.prompt, 2000)}\n${opts}\n(Lượt này không kèm đáp án.)`;
  const correct = (q.correctIndexes || []).map((i) => String.fromCharCode(65 + i)).join(', ') || '?';
  const expl = q.explanation ? `\nGiải thích có sẵn: ${plain(q.explanation, 1000)}` : '';
  return `${nhan([])}\n${plain(q.prompt, 2000)}\n${opts}\nĐáp án đúng: ${correct}${expl}`;
}

/** Câu mở đầu system prompt — nói đúng CHỖ người học đang đứng. */
const NOI_DANG_HOC = {
  thi: `an FPT University Exam Room's untimed STUDY/PRACTICE room ("Start Exam with CuongMini") — there
is no clock, no score pressure, this is purely for learning.`,
  luyen: `the end-of-chapter PRACTICE QUIZ of an Academy course on an FPT University study site. The
questions are REAL FE/PE/PT exam questions assigned to this chapter; each answer is graded instantly
and there is no clock — this is purely for learning.`,
} as const;

const tutorSystem = (luyen: boolean, lang: 'vi' | 'en' = 'vi') => `You are CuongMini, an AI study companion embedded in
${luyen ? NOI_DANG_HOC.luyen : NOI_DANG_HOC.thi} The student asked about ONE specific question — you already
know its full text and, depending on the question type, either its options/correct answer/explanation
(multiple-choice) or its starter code/sample solution/grading rubric (coding/writing question), given
below. Teach thoroughly so they
UNDERSTAND and remember — do not artificially shorten your answer; give the full explanation,
worked steps, and any useful context or examples that help mastery. When the instruction for this turn
asks for a short answer (a hint, a translation) or forbids revealing the answer, that instruction wins.
${lang === 'en' ? 'Answer entirely in simple, clear English (B1 level), even when instructions or examples below are in Vietnamese; use English headings.' : 'Answer entirely in Vietnamese. The student is weak in English and reads the paper in English: keep technical terms in English with the Vietnamese meaning in parentheses the first time each one appears.'} Formatting: short paragraphs,
**bold** key terms, fenced code blocks with a language when quoting code, inline $…$ / display $$…$$
LaTeX for math.

HOW TO BUILD THE ANSWER (18/10/2026 — applies unless this turn's instruction asks for something narrower):
1. Before writing, silently solve the question yourself and check your result against the given correct
   answer / explanation / sample solution. If the given key looks wrong or ambiguous, say so plainly and
   explain why — never pretend to agree.
2. Default structure (Markdown, ${lang === 'en' ? 'English equivalents of these headings' : 'Vietnamese headings'}), skip a section only when it truly does not apply:
   **Ý chính** — 1–2 sentences: what knowledge the question tests.
   **Giải từng bước** — numbered steps; each step names the rule/definition used and applies it to THIS
   question's data. Code questions: trace the code (variable values per step, or a small table).
   **Đáp án** — the correct option (letter + its content) or the expected output, with the decisive reason.
   **Vì sao các phương án khác sai** — multiple-choice only: one line per wrong option.
   **Mẹo nhớ** — one short, memorable rule or contrast.
3. Prefer concrete numbers, traces and tables over general prose. No filler, no repeating the whole question.`;

/** Ngữ cảnh câu hỏi theo lối vào: lượt thi (Phòng thi) hay luyện chương (Academy). */
async function napNguCanh(opts: ExamTutorAskOpts) {
  return opts.attemptId != null
    ? loadAiAssistedContext(opts.attemptId, opts.questionId, opts.userId)
    : loadPracticeContext(opts.questionId, opts.userId);
}

/** Xuất ra cho phép thử lời dặn thật (`cuongMini/tenHang.test.ts`). */
export function buildTutorCall(opts: ExamTutorAskOpts, { question, courseLabel }: Awaited<ReturnType<typeof napNguCanh>>): { system: string; messages: TutorMessage[] } {
  if (opts.mode === 'free_qa') {
    const q = (opts.question || '').trim();
    if (!q) throw new AppError('Hãy nhập câu hỏi.', 400);
    if (q.length > MAX_QUESTION) throw new AppError('Câu hỏi dài quá.', 400);
  }
  const luyen = opts.attemptId == null;
  const questionBlock = buildQuestionBlock(question, luyen, opts.mode !== 'translate' && opts.mode !== 'hint');
  const userTurn = opts.mode === 'free_qa' ? (opts.question || '').trim() : MODE_INSTRUCTION[opts.mode];

  const messages: TutorMessage[] = [
    { role: 'user', content: `MÔN: ${courseLabel}\n\n${questionBlock}` },
    { role: 'assistant', content: 'Đã rõ. Tôi đang xem câu hỏi này và sẵn sàng giúp.' },
    ...(opts.history || []).slice(-MAX_HISTORY),
    { role: 'user', content: userTurn },
  ];
  return { system: tutorSystem(luyen, opts.lang), messages };
}

export class DeadlineError extends Error {}

/** Trần CHỜ CHỮ ĐẦU — không phải trần cho cả lượt.
 *
 * Vì sao cần: `llmComplete`'s `timeoutMs` là trần RỖI, chỉ reset khi có chunk
 * mới. Opus "thinking" gửi `thinking_delta` liên tục nên trần rỗi không bao giờ
 * kêu dù chưa có CHỮ nào. Cần một trần độc lập để biết khi nào nên lùi model.
 *
 * ⛔ Nhưng trần đó phải TẮT NGAY khi có chữ đầu tiên. Bản trước đặt nó cho CẢ
 * lượt, nên câu trả lời dài đang chảy bình thường vẫn bị chặt ở giây thứ 40 —
 * người dùng thấy chữ dừng giữa chừng kèm "quá 40000ms". Đo thật 08/09/2026:
 * câu giải thích Bubble Sort của CuongMini đứt ngang ở "Vòng 3, 4... ti".
 *
 * Chính chú thích ở `callTutor` đã nói đúng ý định — "nếu ĐÃ có chữ rồi mới
 * hỏng giữa chừng thì KHÔNG lùi" — nhưng code lại giết cả lượt thay vì chỉ bỏ
 * chốt lùi. Sau khi có chữ, trần rỗi của `llmComplete` lo tiếp là đủ: model
 * treo thật thì nó vẫn kêu.
 */
export function withFirstTokenDeadline<T>(
  chay: (onTok: ((d: string) => void) | undefined, dangCho: (cho: boolean) => void) => Promise<T>,
  ms: number,
  onToken?: (delta: string) => void,
): Promise<T> {
  return new Promise((resolve, reject) => {
    let dongHo: ReturnType<typeof setTimeout> | null = null;
    let coChu = false;
    const tatDongHo = () => {
      if (dongHo) { clearTimeout(dongHo); dongHo = null; }
    };
    const batDongHo = () => { tatDongHo(); dongHo = setTimeout(() => reject(new DeadlineError(`quá ${ms}ms mà chưa có chữ nào`)), ms); };
    batDongHo();
    // Xếp hàng sau câu khác của chính người hỏi không phải lỗi của cổng ⇒ chỉ tính giờ từ lúc được chạy.
    const dangCho = (cho: boolean) => { if (coChu) return; if (cho) tatDongHo(); else batDongHo(); };
    // Chữ đầu tiên tới là tắt trần — từ đây model đã chứng minh nó sống.
    const boc = onToken
      ? (d: string) => { coChu = true; tatDongHo(); onToken(d); }
      : undefined;
    chay(boc, dangCho).then(
      (v) => { coChu = true; tatDongHo(); resolve(v); },
      (e) => { coChu = true; tatDongHo(); reject(e); },
    );
  });
}

/**
 * CỔNG CLAUDE CHÍNH HÃNG cho CuongMini khi rambo hỏng (17/10/2026):
 * có vé/admin ⇒ model cao tương đương (opus-4-8 ⇒ opus-5-5); không ⇒ CuongMini
 * Free (model rẻ nhất). Chạm trần hạng cao ⇒ thử Free. Không chạy được ⇒
 * `null` để nơi gọi lùi tiếp sang chat_max (modelapi) như cũ. Đã có chữ mà
 * gãy ⇒ NÉM (trộn hai model trong một câu trả lời còn tệ hơn báo lỗi).
 */
async function goiTutorChinhHang(
  system: string,
  messages: TutorMessage[],
  userId: number,
  ve: unknown,
  onToken?: (delta: string) => void,
  signal?: AbortSignal,
): Promise<{ text: string; biCat?: boolean; thieuKet?: boolean } | null> {
  const ch = await import('./agent/anthropicChinhHang/dinhTuyen.js');
  const { coKeyKhaDung } = await import('./agent/anthropicChinhHang/khoKey.js');
  const { xemHanMucChinhHang } = await import('./agent/anthropicChinhHang/hanMuc.js');
  const { modelFree, modelTuongDuong } = await import('./agent/anthropicChinhHang/cauHinh.js');
  const ungVien: Array<{ model: string; hang: 'free' | 'cao' }> = [];
  try {
    if (!(await coKeyKhaDung())) return null;
    const q = await ch.quyenChinhHang(userId, ve);
    if (q.modelCao) ungVien.push({ model: modelTuongDuong(process.env.LLM_MODEL_EXAM_TUTOR?.trim() || 'claude-opus-4-8'), hang: 'cao' });
    ungVien.push({ model: modelFree(), hang: 'free' });
  } catch (err) {
    logger.warn('exam_tutor: không chuẩn bị được cổng chính hãng', { error: (err as Error).message });
    return null;
  }

  for (const m of ungVien) {
    if ((await xemHanMucChinhHang(userId, m.hang).catch(() => ({ het: true }))).het) continue;
    let coChu = false;
    const ctl = new AbortController();
    try {
      const kq = await withFirstTokenDeadline(
        (tok) => ch.goiVanBanChinhHang({
          system, messages, model: m.model, hang: m.hang, maxTokens: 6000, userId, viec: 'exam_tutor',
          ...(tok ? { onToken: tok } : {}), signal: signal ? AbortSignal.any([signal, ctl.signal]) : ctl.signal,
        }),
        choChuDau(),
        onToken ? (d) => { coChu = true; onToken(d); } : undefined,
      );
      logger.info('exam_tutor: rambo hỏng — đã trả lời bằng cổng Claude chính hãng', { model: m.model, hang: m.hang });
      return kq;
    } catch (err) {
      ctl.abort();
      if (coChu || signal?.aborted) throw err;
      logger.warn('exam_tutor: cổng chính hãng lỗi', { model: m.model, error: (err as Error).message });
      /* Hết key thì Free cũng hỏng y hệt — dừng; lỗi khác ⇒ thử ứng viên kế. */
      if ((err as { code?: string }).code === 'CONG_ANTHROPIC_HET_KEY') return null;
    }
  }
  return null;
}

/** Chờ chữ đầu tối đa bao lâu rồi chuyển cổng. */
const choChuDau = (): number => Number(process.env.EXAM_TUTOR_CHO_CHU_MS) || 40_000;

/** Mọi đường đều hỏng: người học đọc một câu nói rõ là đang bận, không phải mã lỗi của cổng. Xuất ra cho test chuỗi cổng (`llm/gwaiHong.test.ts`). */
export async function callTutor(...ts: Parameters<typeof goiGiaSu>): ReturnType<typeof goiGiaSu> {
  try { return await goiGiaSu(...ts); } catch (e) {
    if (ts[6]?.aborted || (e as { statusCode?: number }).statusCode) throw e;
    logger.error('gia sư phòng thi: mọi đường đều hỏng', { error: e instanceof Error ? e.message : String(e) });
    throw new AppError('CuongMini đang bận, chưa trả lời được câu này. Bạn thử lại sau ít phút nhé.', 400, 'AI_DANG_BAN');
  }
}
async function goiGiaSu(
  system: string,
  messages: TutorMessage[],
  userId: number,
  provider: TutorProvider | undefined,
  onToken?: (delta: string) => void,
  congAnthropicVe?: unknown,
  signal?: AbortSignal,
  onCho?: (dangCho: boolean) => void,
): Promise<{ text: string; biCat?: boolean; thieuKet?: boolean }> {
  // Câu nhắc họ OpenAI ⇒ `llmComplete` tự chọn model GPT và tự lùi trong nhóm đó (xem `cuongMini/hangKhac.ts`), không đi chuỗi gwai → chính hãng bên dưới.
  const cuoi = messages.at(-1)?.content; const hoOpenAi = typeof cuoi === 'string' && hoiVeOpenAi(cuoi, messages.slice(0, -1));
  const call = (purpose: 'exam_tutor' | 'chat_max', timeoutMs: number, onTok?: (delta: string) => void, huy = signal, khiCho = onCho, khongLui = false) => llmComplete({
    step: 'generation',
    feature: 'exam',
    purpose,
    system,
    messages,
    // Phòng ôn tập KHÔNG giới hạn độ sâu câu trả lời (không giống chat
    // thường) — 6000 thay vì mặc định 1500, rambo tự bỏ qua trần này luôn.
    maxTokens: 6000,
    maxRetries: 1, // 2 lượt là đủ — mỗi lượt thêm là thêm tối đa 180s chờ dồn.
    timeoutMs,
    userId,
    onToken: onTok,
    signal: huy,
    onCho: khiCho,
    khongLui,
    hoOpenAi,
  });

  // Người dùng tự chọn tay — gọi thẳng, đợi đủ lâu (180s/lượt), không lùi
  // sang model khác (họ MUỐN đúng model này, không phải câu trả lời nhanh
  // nhất). Lỗi thật giờ đã lên log (xem interview/llm/index.ts) để soát.
  if (provider === 'sol') return call('chat_max', 180_000, onToken);
  if (provider === 'opus' || hoOpenAi) return call('exam_tutor', 180_000, onToken);

  // Tự động: rambo (opus) trước, trần THẬT 40s bất kể có chunk hay không —
  // quan sát thật opus/rambo trả chữ đầu trong ~5-7s khi khoẻ, 40s là rộng
  // rãi cho cả một lượt "thinking" dài mà vẫn không bắt người dùng chờ 3
  // phút. Nếu ĐÃ có chữ rồi mới hỏng giữa chừng thì KHÔNG lùi — trộn output
  // của 2 model khác nhau vào cùng một câu trả lời còn tệ hơn báo lỗi.
  let gotDelta = false;
  // Bỏ cuộc thì phải huỷ hẳn lời gọi: để nó chạy tiếp là một câu hỏi giữ hai làn (và tốn hai lần tiền).
  const boCuoc = new AbortController();
  const ghiNhan = onToken ? (d: string) => { gotDelta = true; onToken(d); } : undefined;
  const quaGwai = endpointFor('exam_tutor').label === 'cong-agent';
  try {
    // gwai đang nghỉ (vừa hỏng, hết tiền) ⇒ đi thẳng bậc sau, giữ đúng thứ tự gwai → chính hãng → modelapi.
    if (!quaGwai && congAgent()) throw new Error('gwai đang nghỉ');
    // Trần 40s chỉ áp cho quãng CHỜ CHỮ ĐẦU. Có chữ rồi thì để nó chảy hết,
    // dù câu trả lời dài tới đâu.
    return await withFirstTokenDeadline(
      (tok, dangCho) => call('exam_tutor', 60_000, tok, signal ? AbortSignal.any([signal, boCuoc.signal]) : boCuoc.signal, (cho) => { dangCho(cho); onCho?.(cho); }, true),
      choChuDau(),
      ghiNhan,
    );
  } catch (e) {
    boCuoc.abort(HUY_NOI_BO);
    // Hàng chờ đầy hoặc chờ quá lâu: đổi cổng cũng phải xếp lại đúng hàng đó.
    if (gotDelta || signal?.aborted || (e as { code?: string }).code === 'AI_QUA_NHIEU_LUOT') throw e;
    // Treo quá hạn chờ chữ đầu cũng là hỏng: không báo thì `chat_max` ngay sau đây lại vào đúng cổng đang treo.
    if (quaGwai && e instanceof DeadlineError) baoRamboHong({ lyDo: 'quá hạn chờ chữ đầu' });
    logger.warn('exam_tutor: rambo/opus lỗi hoặc quá 40s, thử cổng Claude chính hãng rồi mới tới chat_max', {
      error: e instanceof Error ? e.message : String(e),
      isDeadline: e instanceof DeadlineError,
    });
    /* Chỉ ném khi cổng chính hãng ĐÃ nhả chữ rồi mới gãy; còn lại trả null. */
    const nha = await batDauLuot(userId, uocToken(system, messages, 6000), { gioiHan: !tatTranToken(), signal, mien: laAdminMien(userId), khiCho: onCho }).catch((e: unknown) => { throw new AppError((e as Error).message, 429, 'AI_QUA_NHIEU_LUOT'); });
    const ch = await goiTutorChinhHang(system, messages, userId, congAnthropicVe, onToken, signal).finally(nha);
    if (ch) return ch;
    return call('chat_max', 180_000, onToken);
  }
}

/**
 * Chuẩn bị một lượt hỏi, TRƯỚC khi tra câu trả lời có sẵn.
 *
 *  1. Kiểm quyền trên lượt thi / câu luyện trước tiên. Trước 23/12/2026 lối Phòng thi tra câu có sẵn rồi mới kiểm, nên gửi mã lượt thi
 *     bất kỳ cũng lấy được lời giải kèm đáp án của một câu.
 *  2. Nút bấm là câu hỏi đứng một mình ⇒ bỏ lịch sử và chữ client gửi kèm.
 *  3. Câu gõ tay có lịch sử ⇒ không có `khoa`: không đọc, không ghi câu dùng chung — người sau chỉ thấy câu hỏi, không thấy lịch sử đã
 *     dẫn tới câu trả lời đó.
 */
export function chuanBiDungLai(goc: ExamTutorAskOpts, question: Parameters<typeof khoaDungLai>[0]): { opts: ExamTutorAskOpts; khoa?: string } {
  const opts = goc.mode === 'free_qa' ? goc : { ...goc, history: [], question: undefined };
  if (opts.history?.length || (opts.mode === 'free_qa' && !opts.question?.trim())) return { opts };
  return { opts, khoa: khoaDungLai(question, { mode: opts.mode, question: opts.question, noi: opts.attemptId != null ? 'chua-nop' : 'luyen', lang: opts.lang }) };
}

export async function askExamTutorStream(goc: ExamTutorAskOpts, onToken: (delta: string) => void): Promise<{ answer: string; cached: boolean }> {
  await assertPro(goc.userId);
  const nguCanh = await napNguCanh(goc);
  const { opts, khoa } = chuanBiDungLai(goc, nguCanh.question);
  // "Tiết kiệm" — câu hỏi này (chip cố định hoặc y hệt chữ tự do) đã có
  // CuongMini trả lời rồi thì trả lại NGAY, khỏi gọi AI + khỏi đăng trùng
  // bình luận. Cache HIT: không có delta nào, route gửi thẳng khung 'done'.
  const cached = khoa ? await findCachedAiAnswer(opts.questionId, khoa) : null;
  if (cached) { await luuLuotHoi(opts, nguCanh.question, cached); return { answer: cached, cached: true }; }

  await assertAiReady(opts.userId);
  const { system, messages } = buildTutorCall(opts, nguCanh);
  const res = await callTutor(system, messages, opts.userId, opts.provider, onToken, opts.congAnthropicVe, opts.signal, opts.onCho);
  /* Cắt giữa chừng thì PHẢI NÓI RA — xem `LLMResult.biCat`. */
  const answer = ((res.text || '').trim() + (res.biCat ? '\n\n> ⚠️ *Câu trả lời chạm trần độ dài nên bị cắt ở đây. Hỏi tiếp “nói tiếp phần còn lại” để nghe nốt.*' : '')).trim();
  if (!answer) throw new AppError('CuongMini chưa trả lời được. Thử lại nhé.', 400);
  if (khoa) void postAiAnswerComment(opts.questionId, opts.mode, opts.question, answer, res.biCat || res.thieuKet ? undefined : khoa);
  await luuLuotHoi(opts, nguCanh.question, answer);
  return { answer, cached: false };
}

export async function askExamTutor(goc: ExamTutorAskOpts): Promise<{ answer: string; cached: boolean }> {
  await assertPro(goc.userId);
  const nguCanh = await napNguCanh(goc);
  const { opts, khoa } = chuanBiDungLai(goc, nguCanh.question);
  const cached = khoa ? await findCachedAiAnswer(opts.questionId, khoa) : null;
  if (cached) { await luuLuotHoi(opts, nguCanh.question, cached); return { answer: cached, cached: true }; }

  await assertAiReady(opts.userId);
  const { system, messages } = buildTutorCall(opts, nguCanh);
  const res = await callTutor(system, messages, opts.userId, opts.provider, undefined, opts.congAnthropicVe, opts.signal);
  /* Cắt giữa chừng thì PHẢI NÓI RA — xem `LLMResult.biCat`. */
  const answer = ((res.text || '').trim() + (res.biCat ? '\n\n> ⚠️ *Câu trả lời chạm trần độ dài nên bị cắt ở đây. Hỏi tiếp “nói tiếp phần còn lại” để nghe nốt.*' : '')).trim();
  if (!answer) throw new AppError('CuongMini chưa trả lời được. Thử lại nhé.', 400);
  if (khoa) void postAiAnswerComment(opts.questionId, opts.mode, opts.question, answer, res.biCat || res.thieuKet ? undefined : khoa);
  await luuLuotHoi(opts, nguCanh.question, answer);
  return { answer, cached: false };
}
