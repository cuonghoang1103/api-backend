/**
 * Ẩn một câu khỏi đề mà không xoá gì (23/12/2026). Tệp đề ghi `an: true` ở câu ⇒ bộ nạp chuyển đúng dòng `exam_questions`
 * đó, cùng dấu trang và bình luận, sang đề kho "Câu đã ẩn" của đề (mã `AN-<id đề>`, source `CAU_AN`, isPublished = false).
 * Bỏ `an` rồi nạp lại ⇒ câu về đúng đề, đúng chỗ, giữ nguyên mã câu. Câu KHÔNG được bỏ khỏi tệp: bỏ là bộ nạp xoá.
 * Phía máy chủ: `deHien()` / `biAn()` trong src/services/exam/deAn.ts không bao giờ cho đề kho hiện ra.
 */
export const NGUON_KHO = 'CAU_AN'; // phải giống src/services/exam/deAn.ts
export const maKho = (examId) => `AN-${examId}`;

export const timKho = (prisma, exam) => prisma.exam.findFirst({ where: { courseId: exam.courseId, source: NGUON_KHO, code: maKho(exam.id) }, select: { id: true } });
export async function layKho(prisma, exam) {
  return (await timKho(prisma, exam)) ?? prisma.exam.create({
    data: {
      courseId: exam.courseId, kind: exam.kind, peType: exam.peType, code: maKho(exam.id), source: NGUON_KHO, isPublished: false, sortOrder: 9999,
      title: `Hidden questions of ${exam.code ?? `#${exam.id}`}|||Câu đã ẩn của đề ${exam.code ?? `#${exam.id}`}`,
      description: 'Kho của bộ nạp đề, không phải đề thi. Đừng xuất bản, đừng xoá.',
    },
    select: { id: true },
  });
}

/** Chuyển câu sang đề khác, dấu trang và bình luận đi theo. */
export const chuyenCau = (prisma, ids, examId) => prisma.$transaction([
  prisma.examQuestion.updateMany({ where: { id: { in: ids } }, data: { examId } }),
  prisma.examQuestionBookmark.updateMany({ where: { questionId: { in: ids } }, data: { examId } }),
  prisma.examQuestionComment.updateMany({ where: { questionId: { in: ids } }, data: { examId } }),
]);

/** Câu sắp bị XOÁ khỏi CSDL vì tệp không còn câu đó: nói rõ mất gì. */
export async function canhBaoXoa(prisma, tenDe, ids) {
  const [dau, bl] = await Promise.all([
    prisma.examQuestionBookmark.findMany({ where: { questionId: { in: ids } }, select: { questionId: true } }),
    prisma.examQuestionComment.findMany({ where: { questionId: { in: ids } }, select: { questionId: true } }),
  ]);
  const cau = new Set([...dau, ...bl].map((x) => x.questionId)).size;
  return `    ⚠️  ĐỀ ${tenDe}: ${ids.length} câu có trong CSDL mà tệp không còn ⇒ SẼ BỊ XOÁ (mã câu ${ids.slice(0, 20).join(', ')}${ids.length > 20 ? '…' : ''}). `
    + `${cau} câu trong đó có dấu trang hoặc bình luận (${dau.length} dấu trang mất hẳn, ${bl.length} bình luận rời khỏi câu). Chỉ muốn ẩn thì giữ câu trong tệp và ghi an: true.`;
}
