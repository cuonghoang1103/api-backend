/**
 * Điều kiện nhận tờ "Hoàn thành" — chỉ tính ở MÁY CHỦ, từ dữ liệu máy chủ tự ghi (CC-02):
 *   học đủ mọi bài đã xuất bản của khoá (trừ bài phụ trợ 🧰 Bộ công cụ, xem baiKhongTinh.ts) VÀ quiz mỗi chương từ 80%. Chương không có quiz thì bỏ qua.
 * Điểm quiz một chương = tổng câu đúng ở lần làm tốt nhất của từng bài quiz / tổng câu hiện có. Quiz chưa nộp tính 0.
 * Câu có nhãn "Nâng cao, ngoài đề" không tính vào cả hai vế; chương chỉ toàn câu nâng cao thì bỏ qua như chương không có quiz.
 */
import { prisma } from '../../config/database.js';
import { baiTinhCuaKhoa } from '../course/baiKhongTinh.js';
import { diemXet, type LuotLam } from '../course/cauNangCao.js';

export const NGUONG_QUIZ = 80;
export interface ChuongQuiz { id: number; ten: string; phanTram: number; dat: boolean; /** Bài quiz điểm thấp nhất của chương, để dẫn thẳng tới chỗ cần làm lại. */ baiYeu: number }
export interface TinhTrang { tongBai: number; xongBai: number; chuong: ChuongQuiz[]; quizTrungBinh: number | null; duBai: boolean; duQuiz: boolean; du: boolean }

interface BaiQuiz { lessonId: number; chuongId: number; tenChuong: string; soCau: number }
/** THUẦN: gộp điểm theo chương. `tot` = tỉ lệ đúng tốt nhất (0–1) theo mã bài. */
export function gopChuong(quiz: BaiQuiz[], tot: Map<number, number>): { chuong: ChuongQuiz[]; trungBinh: number | null } {
  const m = new Map<number, { ten: string; dung: number; tong: number; yeu: number; tiLe: number }>(); let D = 0; let T = 0;
  for (const q of quiz) {
    if (q.soCau <= 0) continue;
    const c = m.get(q.chuongId) ?? { ten: q.tenChuong, dung: 0, tong: 0, yeu: q.lessonId, tiLe: 2 }; const t = Math.min(1, Math.max(0, tot.get(q.lessonId) ?? 0)); const d = t * q.soCau;
    if (t < c.tiLe) { c.tiLe = t; c.yeu = q.lessonId; }
    c.dung += d; c.tong += q.soCau; D += d; T += q.soCau; m.set(q.chuongId, c);
  }
  // Làm tròn XUỐNG: 79,9% chưa phải 80%. Cộng epsilon để 0,8 lưu nhị phân không thành 79.
  const pt = (a: number, b: number) => Math.floor((a / b) * 100 + 1e-9);
  return { chuong: [...m].map(([id, c]) => ({ id, ten: c.ten, phanTram: pt(c.dung, c.tong), dat: pt(c.dung, c.tong) >= NGUONG_QUIZ, baiYeu: c.yeu })), trungBinh: T ? pt(D, T) : null };
}

/** `chiKhiDuBai`: chưa học đủ bài thì khỏi đọc đề quiz (gọi sau mỗi lần nộp quiz, mỗi lần đánh dấu bài). */
export async function tinhTinhTrang(userId: number, courseId: number, chiKhiDuBai = false): Promise<TinhTrang> {
  const bai = await prisma.lesson.findMany({
    where: baiTinhCuaKhoa(courseId), orderBy: [{ section: { sortOrder: 'asc' } }, { sectionId: 'asc' }, { sortOrder: 'asc' }],
    select: { id: true, lessonType: true, sectionId: true, section: { select: { title: true } } },
  });
  const maBai = bai.map((b) => b.id); const maQuiz = bai.filter((b) => b.lessonType === 'QUIZ').map((b) => b.id);
  // Lọc theo mã bài CỦA KHOÁ: dòng tiến độ trỏ sang bài khoá khác không được tính.
  const xong = await prisma.lessonProgress.count({ where: { isCompleted: true, lessonId: { in: maBai }, enrollment: { userId, courseId } } });
  if (chiKhiDuBai && (!bai.length || xong < bai.length)) return { tongBai: bai.length, xongBai: xong, chuong: [], quizTrungBinh: null, duBai: false, duQuiz: false, du: false };
  const [de, lam] = await Promise.all([
    maQuiz.length ? prisma.lessonDetail.findMany({ where: { lessonId: { in: maQuiz } }, select: { lessonId: true, quizData: true } }) : [],
    maQuiz.length ? prisma.lessonQuizAttempt.findMany({ where: { userId, lessonId: { in: maQuiz }, submittedAt: { not: null }, total: { gt: 0 } }, select: { lessonId: true, deHash: true, answers: true, correct: true, total: true } }) : [],
  ]);
  const luot = new Map<number, LuotLam[]>();
  for (const l of lam) luot.set(l.lessonId, [...(luot.get(l.lessonId) ?? []), l]);
  const diem = new Map(de.map((d) => [d.lessonId, diemXet(d.quizData, luot.get(d.lessonId) ?? [])]));
  const g = gopChuong(bai.filter((b) => b.lessonType === 'QUIZ').map((b) => ({ lessonId: b.id, chuongId: b.sectionId, tenChuong: b.section.title, soCau: diem.get(b.id)?.soCau ?? 0 })), new Map([...diem].map(([id, x]) => [id, x.tot])));
  const duBai = bai.length > 0 && xong >= bai.length; const duQuiz = g.chuong.every((c) => c.dat);
  return { tongBai: bai.length, xongBai: Math.min(xong, bai.length), chuong: g.chuong, quizTrungBinh: g.trungBinh, duBai, duQuiz, du: duBai && duQuiz };
}
