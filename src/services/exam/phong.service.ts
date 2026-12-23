/**
 * Một phòng thi cho mọi kiểu lượt (EX-06, 23/12/2026): thi đề thật, thi đề trộn, luyện từng câu, học cùng CuongMini.
 * Trả một hình dạng duy nhất cho component `KhungThi` ở web. Hợp đồng: docs/phong-thi-khung.md.
 */
import { AppError } from '../../middleware/errorHandler.js';
import { chotLuotHetGio, dapAnDe, loadOwnedAttempt, submitFinalExam, traDeChoNguoiLam } from '../exam.service.js';
import { assertAiReady, assertPro, revealAnswer } from '../examTutor.service.js';
import { prisma } from '../../config/database.js';
import { chuCuaCau, dichCauAnh, type ChuCau } from './chuDe.js';
import { tuKhoaCuaCau, type CauDo } from './tuKhoa.js';
import { chanCauDangThi } from './khoaDeDangThi.js';
import { baiDaLuu, kiemCauLuyen, layDeFe, nopFe, MODE_LUYEN, MODE_STANDARD } from './moPhong.service.js';
import { diemDat, hocKyDe, loaiDe, nhanDe } from './loaiDe.js';
import { themTraiDapAn } from './traiDapAn.js';

export type CheDoPhong = 'thi' | 'luyen' | 'cuongmini';
/** FE = trắc nghiệm (có thể kèm câu gõ code) · VIET · NOI · CODE = nộp .zip cho AI chấm · ZIP = nộp .zip, tự chấm theo tiêu chí. */
export type KieuPhong = 'FE' | 'VIET' | 'NOI' | 'CODE' | 'ZIP';

const AN_HAN_MS = 90_000;
/** Câu ảnh ở phòng ôn: kèm chữ máy đọc và bản Anh Việt đã dịch. Lượt thi tính giờ không bao giờ đi qua đây. */
const kemChu = <Q extends { id: number }>(cau: Q[], chu: Map<number, ChuCau>): Q[] => (chu.size ? cau.map((q) => ({ ...q, ...(chu.get(q.id) ?? {}) })) : cau);
/** Phòng ôn: mỗi câu kèm từ khoá trong đề, có ngay, không gọi AI. */
const kemTu = <Q extends object>(cau: Q[], ma: string | null): Q[] => cau.map((q) => ({ ...q, tuKhoa: tuKhoaCuaCau(ma, q as CauDo) }));
const duongMon = (ma: string | null | undefined) => (ma ? `/exam/${encodeURIComponent(ma)}` : '/exam');

export async function layPhong(attemptId: number, userId: number) {
  let a = await loadOwnedAttempt(attemptId, userId);
  const c = a.exam.course;
  const ma = c?.courseCode ?? c?.slug ?? null;
  const ketQua = `/exam/attempt/${a.id}`;

  if (a.mode !== MODE_STANDARD) {
    const p = a.paper as { loai?: string; nguon?: string; title?: string; code?: string | null; deThat?: { title: string; nhan?: string; code?: string | null }; cau?: unknown[] } | null;
    if (p?.loai === 'PE') return { kieu: 'ZIP' as KieuPhong, trangThai: a.status, duongKetQua: ketQua, duongThoat: duongMon(ma), tenDe: p.nguon === 'EXAM' ? nhanDe({ kind: 'PE', code: p.code ?? null, title: p.title ?? '' }) : p.title ?? '', ma, ngan: c?.courseCode ?? 'PE', ky: hocKyDe({ code: p.code ?? null, title: p.title ?? '' })?.ky ?? null };
    const d = await layDeFe(attemptId, userId);
    const luyen = d.attempt.mode === MODE_LUYEN;
    const chu = luyen ? await chuCuaCau(d.questions.filter((q) => q.chiAnh).map((q) => q.id), c?.courseCode) : new Map<number, ChuCau>();
    const onLai = !!(p as { onLai?: boolean } | null)?.onLai;
    return {
      kieu: 'FE' as KieuPhong, trangThai: d.attempt.status, duongKetQua: ketQua, duongThoat: duongMon(ma),
      luot: { id: a.id, cheDo: (a.aiAssisted ? 'cuongmini' : luyen ? 'luyen' : 'thi') as CheDoPhong, batDau: d.attempt.startedAt, hetHan: d.attempt.expiresAt, gioMayChu: d.attempt.serverNow },
      de: { id: a.examId, ma, ngan: c?.courseCode ?? 'FE', ky: p?.deThat ? hocKyDe({ code: p.deThat.code ?? null, title: p.deThat.title })?.ky ?? null : null, ten: p?.deThat ? p.deThat.nhan ?? p.deThat.title : onLai ? `${d.questions.length} questions to review|||ôn lại ${d.questions.length} câu` : `mixed paper, ${d.questions.length} questions|||đề trộn ${d.questions.length} câu`, thangDiem: d.paper.thangDiem, diemDat: d.paper.diemDat, given: null, soDapAn: d.questions.filter((q) => q.coDapAn).length, thamKhao: d.questions.some((q) => q.chiAnh && q.coDapAn) },
      cau: ((c2) => (luyen ? kemTu(c2, ma) : c2))(kemChu(d.questions.map((q) => ({ ...q, kind: 'MCQ' as const, nhom: q.nhomTen, points: 1, language: null, starterCode: null, expectedOutput: null })), chu)),
      traLoi: d.answers as Record<string, unknown>, co: d.progress.flags, viTri: d.progress.idx,
    };
  }

  if (a.status === 'IN_PROGRESS' && a.expiresAt && Date.now() > a.expiresAt.getTime() + AN_HAN_MS) {
    await chotLuotHetGio(a.id, userId);
    a = await loadOwnedAttempt(attemptId, userId);
  }
  const kieu: KieuPhong = a.exam.kind === 'FE' ? 'FE' : a.exam.peType === 'WRITE' ? 'VIET' : a.exam.peType === 'SPEAK' ? 'NOI' : 'CODE';
  const luu = await baiDaLuu(a.id);
  let cau = traDeChoNguoiLam(a.exam, ma);
  if (luu.thuTuCau?.length && kieu === 'FE') {
    const vt = new Map(luu.thuTuCau.map((id, i) => [id, i]));
    cau = [...cau].sort((x, y) => (vt.get(x.id) ?? 1e9) - (vt.get(y.id) ?? 1e9)); // câu thêm sau khi bắt đầu xếp cuối
  }
  const cheDo = (a.aiAssisted ? 'cuongmini' : a.expiresAt || kieu !== 'FE' ? 'thi' : 'luyen') as CheDoPhong;
  if (cheDo !== 'thi' && kieu === 'FE') {
    const xem = new Set(((a.progress as { daKiem?: number[] } | null)?.daKiem ?? []).map(Number));
    const goc = new Map((await themTraiDapAn(a.exam.courseId, userId, a.exam.questions.filter((q) => xem.has(q.id)))).map((q) => [q.id, q]));
    cau = kemChu(cau, await chuCuaCau(cau.filter((q) => (q as { chiAnh?: boolean }).chiAnh).map((q) => q.id), ma))
      .map((q) => { const o = xem.has(q.id) ? goc.get(q.id) : undefined; return o ? { ...q, daKiem: true, correctIndexes: o.correctIndexes, explanation: o.explanation, baiMau: o.sampleSolution } : q; });
    cau = kemTu(cau, ma);
  }
  const thang = Number(a.exam.totalPoints) || 10;
  return {
    kieu, trangThai: a.status, duongKetQua: ketQua, duongThoat: duongMon(ma),
    luot: { id: a.id, cheDo, batDau: a.startedAt, hetHan: a.expiresAt, gioMayChu: new Date(), daoCau: !!luu.thuTuCau?.length },
    de: {
      id: a.examId, ma, ngan: c?.courseCode ?? loaiDe(a.exam), ky: hocKyDe(a.exam)?.ky ?? null, ten: nhanDe(a.exam), thangDiem: thang, diemDat: diemDat(thang),
      given: a.exam.attachmentUrl ? { url: a.exam.attachmentUrl, ten: a.exam.attachmentName ?? '' } : null,
      soDapAn: dapAnDe(a.exam).soDapAn, thamKhao: dapAnDe(a.exam).thamKhao,
    },
    cau, traLoi: luu.answers, co: luu.flags, viTri: luu.idx,
  };
}

/** Nộp bài trắc nghiệm. Bài viết, bài nói và .zip có đường nộp riêng vì gửi kèm tệp. */
export async function nopPhong(attemptId: number, userId: number, b: { traLoi?: unknown; maCode?: unknown; tinHieu?: unknown }) {
  const a = await loadOwnedAttempt(attemptId, userId);
  if (a.mode !== MODE_STANDARD) { await nopFe(attemptId, userId, { answers: b.traLoi, integritySignals: b.tinHieu }); }
  else {
    if (a.exam.kind !== 'FE') throw new AppError('Đề này nộp bằng tệp hoặc bài viết', 400);
    // Quá giờ và quá ân hạn: chỉ nhận bản máy chủ đã lưu.
    if (a.expiresAt && a.status === 'IN_PROGRESS' && Date.now() > a.expiresAt.getTime() + AN_HAN_MS) await chotLuotHetGio(a.id, userId);
    else await submitFinalExam(attemptId, userId, (b.traLoi ?? {}) as Record<string, number[]>, (b.maCode ?? {}) as Record<string, string>, b.tinHieu);
  }
  return { duong: `/exam/attempt/${attemptId}` };
}

/** Xem đúng sai một câu: chỉ ở chế độ luyện và phòng CuongMini, không bao giờ khi đang thi tính giờ. */
export async function kiemPhong(attemptId: number, userId: number, cauId: number, chon: unknown) {
  const a = await loadOwnedAttempt(attemptId, userId);
  if (a.mode !== MODE_STANDARD) {
    const r = await kiemCauLuyen(attemptId, userId, cauId, chon);
    return { dung: r.correct, dapAn: r.correctIndexes, giaiThich: r.explanation, chon: r.selected };
  }
  const r = await revealAnswer(attemptId, cauId, userId);
  const p = (a.progress ?? {}) as { daKiem?: number[] };
  if (!(p.daKiem ?? []).includes(cauId)) await prisma.examAttempt.update({ where: { id: a.id }, data: { progress: { ...p, daKiem: [...(p.daKiem ?? []), cauId] } as object } });
  const s = Array.isArray(chon) ? [...new Set(chon.map(Number))].sort((x, y) => x - y) : [];
  const k = [...r.correctIndexes].sort((x, y) => x - y);
  return { dung: k.length && s.length ? s.join() === k.join() : null, dapAn: r.correctIndexes, giaiThich: r.explanation, chon: s, baiMau: r.sampleSolution, ketQuaMau: r.expectedOutput };
}

/** Chép và dịch một câu ảnh ở phòng ôn. Bản đã có thì ai cũng xem được; phải gọi AI thì cần Pro như mọi câu hỏi CuongMini. */
export async function dichPhong(attemptId: number, userId: number, cauId: number) {
  const a = await loadOwnedAttempt(attemptId, userId);
  if (a.expiresAt) throw new AppError('Đang thi tính giờ thì không dịch đề.', 403);
  const p = a.paper as { cau?: Array<{ id: number; prompt: string; imageUrl: string | null; deId?: number }> } | null;
  const q = p?.cau?.find((x) => x.id === cauId) ?? (p ? undefined : a.exam.questions.find((x) => x.id === cauId));
  if (!q) throw new AppError('Không tìm thấy câu hỏi.', 404);
  await chanCauDangThi(userId, { ...q, examId: (q as { deId?: number }).deId ?? a.examId });
  const banChu = await dichCauAnh(cauId, a.exam.course?.courseCode, userId, async () => { await assertPro(userId); await assertAiReady(userId); });
  return { ...banChu, tuKhoa: tuKhoaCuaCau(a.exam.course?.courseCode, { banChu }) };
}

/** Trang kết quả và sổ tay: câu ảnh kèm bản chữ Anh Việt nếu kho đã có. Chỉ gọi khi lượt đã nộp hoặc câu đã lưu của chính mình. */
export async function themBanChu<Q extends { id: number; chiAnh?: boolean }>(ds: Array<{ q: Q; ma: string | null | undefined }>): Promise<Map<number, ChuCau['banChu']>> {
  const theo = new Map<string, number[]>(); for (const { q, ma } of ds) if (q.chiAnh && ma) theo.set(ma, [...(theo.get(ma) ?? []), q.id]);
  const kq = new Map<number, ChuCau['banChu']>();
  for (const [ma, ids] of theo) for (const [id, c] of await chuCuaCau(ids, ma)) if (c.banChu) kq.set(id, c.banChu);
  return kq;
}
