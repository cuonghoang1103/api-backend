/**
 * Phòng thi mô phỏng — phần CSDL (22/11/2026). Mở rộng Exam Room, không phải hệ thống riêng:
 *  - lượt mô phỏng là dòng `exam_attempts` (mode MOCK_EXAM | MOCK_PRACTICE) ⇒ hiện chung tab Lịch sử,
 *    xem lại bằng đúng trang `/exam/attempt/:id` (buildReview rẽ sang `xemLaiMoPhong`);
 *  - lượt cần một `examId` ⇒ đề FE trộn / PE lấy từ Code Lab gắn vào một đề NEO ẩn của môn
 *    (code `__MOCK_FE__` / `__MOCK_PE__`, isPublished=false, không câu hỏi — không hiện ở sảnh);
 *  - PE lấy từ đề PE của Exam Room gắn thẳng `examId` của đề đó (lượt STANDARD của đề không bị ảnh
 *    hưởng: startAttempt/listExamsForCourse chỉ nhìn mode STANDARD).
 *
 * KHÔNG chạy mã người học trên máy chủ. Chấm PE tự động chỉ có khi đề lấy từ Code Lab có máy chấm
 * TRÌNH DUYỆT (iframe sandbox ở máy người học — cùng cơ chế Code Lab); máy chủ kiểm hình dạng kết quả
 * rồi tính điểm (`chuanHoaKetQuaClient` + `tinhDiem`). Còn lại: checklist tự chấm + AI nhận xét TĨNH.
 */
import AdmZip from 'adm-zip';
import { prisma } from '../../config/database.js';
import { putObject } from '../../config/r2.js';
import { AppError } from '../../middleware/errorHandler.js';
import { chuanHoaKetQuaClient, coMayChamTrinhDuyet, testsDayDu, tinhDiem } from '../codeLab.cham.js';
import { nhanXetTinhPe, NHAN_XET_TINH_TRAN_MA } from '../exam.grading.service.js';
import { deHien } from './deAn.js';
import { chanCauDangThi, chanDeDangThi, deDangThi, loiDangThi } from './khoaDeDangThi.js';
import './anhDe.js';
import { chuanDeAnh, kieuDe, laCauAnh, soPhaiChon } from './deAnh.js';
import { diemDat, diemDatCuaLuot, hocKyDe, loaiDe, ngonMon, nhanDe } from './loaiDe.js';
import { themTraiDapAn } from './traiDapAn.js';
import { cauHinhMon, MO_PHONG_MON } from './moPhongConfig.js';
import { thoiGianLamGiay } from './thoiGianLam.js';
import {
  bocDe, chamPaperFe, chuongTuTieuDe, diemTuCham, idCauQuiz, khuTrung, kiemTenTepZip, laMucKhongPhaiChuong, locTraLoi, NHOM_KHAC,
  quizSangCau, thongKe, type CauNganHang, type CauPaper, type NguonNganHang, type PaperFe, type PaperPe,
} from './moPhong.js';

export const MODE_STANDARD = 'STANDARD';
export const MODE_THI = 'MOCK_EXAM';
export const MODE_LUYEN = 'MOCK_PRACTICE';
const MODES_MO_PHONG = [MODE_THI, MODE_LUYEN];

/** Ân hạn khi nộp sau giờ (mạng chậm, đồng hồ máy lệch). */
export const AN_HAN_MS = 90_000;
/** Zip PE: trần như phòng thi thật hay dùng — dự án React không node_modules chỉ vài trăm KB. */
export const ZIP_TRAN_BYTE = 20 * 1024 * 1024;
const ZIP_TRAN_GIAI_NEN = 60 * 1024 * 1024;
const ZIP_TRAN_TEP = 4000;
/** AI nhận xét tĩnh: số lượt mỗi người mỗi ngày (0 = tắt). */
const AI_LUOT_NGAY = () => Math.max(0, Number(process.env.EXAM_MO_PHONG_AI_NGAY ?? 3) || 0);

const num = (v: unknown) => (v == null ? 0 : Number(v));
const laMoPhong = (mode: string | null | undefined) => !!mode && MODES_MO_PHONG.includes(mode);

// ── Môn & đề neo ──────────────────────────────────────────────────────
const trungVi = (a: number[]) => {
  const x = a.filter((v) => v > 0).sort((p, q) => p - q);
  return x.length ? x[Math.floor((x.length - 1) / 2)] : 0;
};

/** Mã môn FPTU (không phân biệt hoa thường: AET102C = AET102c, EX-17) hoặc slug khoá web. */
export async function timMon(ma: string) {
  const m = String(ma || '').trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9-]{1,79}$/.test(m)) throw new AppError('Mã môn không hợp lệ', 400);
  const select = { id: true, title: true, slug: true, courseCode: true, academyType: true } as const;
  const course = await prisma.course.findFirst({ where: { courseCode: { equals: m, mode: 'insensitive' }, academyType: 'FPT' }, select })
    ?? await prisma.course.findFirst({ where: { slug: m.toLowerCase(), exams: { some: { isPublished: true } } }, select });
  if (!course) throw new AppError('Không tìm thấy môn học', 404);
  return { ...course, ma: course.academyType === 'FPT' && course.courseCode ? course.courseCode : course.slug };
}

async function layMon(courseCode: string) {
  const course = await timMon(courseCode);
  const cfg0 = { ...cauHinhMon(course.ma)!, courseCode: course.ma };
  if (cfg0.rieng) return { cfg: cfg0, course };
  // Môn dùng cấu hình chung ⇒ số câu / phút lấy theo TRUNG VỊ các đề thật đã đăng của môn.
  const de = (await prisma.exam.findMany({
    where: { courseId: course.id, ...(await deHien()), kind: { in: ['FE', 'PE'] } },
    select: { kind: true, peType: true, code: true, durationMinutes: true, _count: { select: { questions: true } } },
  })).map((d) => ({ ...d, loai: loaiDe(d), ...kieuDe(d, course.ma, d._count.questions) }));
  const fe = de.filter((d) => d.kind === 'FE' && d.loai === 'FE');
  const pe = de.filter((d) => d.kind === 'PE' && d.loai === 'PE');
  const soCau = trungVi(fe.map((d) => d._count.questions));
  const phutFe = trungVi(fe.map((d) => d.durationMinutes ?? 0));
  const phutPe = trungVi(pe.map((d) => d.durationMinutes ?? 0));
  const cfg = {
    ...cfg0,
    fe: { ...cfg0.fe, ...(soCau >= 10 ? { soCau: Math.min(soCau, 100) } : {}), ...(phutFe >= 10 ? { phut: Math.min(phutFe, 180) } : {}) },
    pe: { ...cfg0.pe, ...(phutPe >= 10 ? { phut: Math.min(phutPe, 240) } : {}) },
  };
  return { cfg, course };
}

async function layDeNeo(courseId: number, kind: 'FE' | 'PE', courseCode: string) {
  const code = kind === 'FE' ? '__MOCK_FE__' : '__MOCK_PE__';
  const co = await prisma.exam.findFirst({ where: { courseId, kind, code }, select: { id: true } });
  if (co) return co.id;
  const tao = await prisma.exam.create({
    data: {
      courseId, kind, code, peType: kind === 'PE' ? 'CODE' : null,
      title: kind === 'FE'
        ? `${courseCode} — Mock FE (mixed from the bank)|||${courseCode} — Đề FE mô phỏng (trộn từ ngân hàng)`
        : `${courseCode} — Mock PE|||${courseCode} — Đề PE mô phỏng`,
      description: 'Anchor for mock attempts — never published.|||Đề neo cho lượt mô phỏng — không bao giờ công khai.',
      isPublished: false, source: 'SAMPLE', sortOrder: 9999,
    },
    select: { id: true },
  });
  return tao.id;
}

// ── Ngân hàng câu FE ─────────────────────────────────────────────────
export async function layNganHang(courseId: number) {
  const sections = await prisma.courseSection.findMany({ where: { courseId }, select: { id: true, title: true, sortOrder: true } });
  const sec = new Map(sections.map((s) => [s.id, s]));
  const nhomCua = (sectionId: number | null) => {
    const s = sectionId != null ? sec.get(sectionId) : undefined;
    if (!s || laMucKhongPhaiChuong(s.title)) return { nhom: NHOM_KHAC, nhomTen: 'Not sorted into a chapter yet|||Chưa phân chương', chuong: null, thuTu: 9999 };
    return { nhom: `s${s.id}`, nhomTen: s.title, chuong: chuongTuTieuDe(s.title), thuTu: s.sortOrder };
  };

  const that = await prisma.examQuestion.findMany({
    where: { kind: 'MCQ', exam: { courseId, kind: 'FE', ...(await deHien()) } },
    select: { id: true, examId: true, prompt: true, imageUrl: true, options: true, correctIndexes: true, explanation: true, sectionId: true },
    orderBy: [{ examId: 'asc' }, { sortOrder: 'asc' }, { id: 'asc' }],
  });
  const cauThat: CauNganHang[] = [];
  const trongSo: Record<string, number> = {};
  let daPhan = 0;
  for (const q of that) {
    const opts = Array.isArray(q.options) ? (q.options as Array<{ text?: string }>).map((o) => ({ text: String(o?.text ?? '') })) : [];
    if (opts.length < 2 || !q.correctIndexes?.length) continue;
    const m = nhomCua(q.sectionId);
    trongSo[m.nhom] = (trongSo[m.nhom] ?? 0) + 1;
    if (m.nhom !== NHOM_KHAC) daPhan += 1;
    cauThat.push({ id: q.id, nguon: 'DE_THAT', prompt: q.prompt, imageUrl: q.imageUrl, options: opts, correctIndexes: q.correctIndexes, explanation: q.explanation, ...m, deId: q.examId });
  }

  // Quiz chương Academy — chỉ chương đánh số ("Chapter N"): Mục 0, Progress Test, Nâng cao, ôn thi bỏ qua.
  const chuong = sections.filter((s) => chuongTuTieuDe(s.title) != null);
  const quizLessons = chuong.length
    ? await prisma.lesson.findMany({
      where: { sectionId: { in: chuong.map((s) => s.id) }, lessonType: 'QUIZ' },
      select: { id: true, sectionId: true, details: { select: { quizData: true } } },
    })
    : [];
  const cauQuiz: CauNganHang[] = [];
  for (const l of quizLessons) {
    const qs = (l.details?.quizData as { questions?: unknown } | null)?.questions;
    if (!Array.isArray(qs)) continue;
    const m = nhomCua(l.sectionId);
    qs.forEach((q, i) => {
      const c = q && typeof q === 'object' ? quizSangCau(q as Record<string, unknown>, { idAm: idCauQuiz(l.id, i), ...m }) : null;
      if (c) cauQuiz.push(c);
    });
  }

  return {
    cauThat, cauQuiz, trongSoThat: trongSo,
    nguonPhanBo: (daPhan > 0 ? 'DE_THAT' : 'DEU') as 'DE_THAT' | 'DEU',
    sections,
  };
}

function chonNganHang(nh: Awaited<ReturnType<typeof layNganHang>>, nguon: NguonNganHang, nhomChon?: string[]) {
  let cau = nguon === 'real' ? nh.cauThat : nguon === 'quiz' ? nh.cauQuiz : [...nh.cauThat, ...nh.cauQuiz];
  cau = khuTrung(cau);
  if (nhomChon?.length) cau = cau.filter((c) => nhomChon.includes(c.nhom));
  // Trọng số theo đề thật; chưa có câu thật nào phân chương ⇒ theo SỐ CÂU ngân hàng mỗi nhóm (các chương
  // ngang nhau vì mỗi chương có bộ quiz cỡ tương đương; câu đề thật chưa phân chương thành một nhóm riêng
  // nên vẫn chiếm phần tương xứng — chia đều theo nhóm thì 200 câu đề thật chỉ còn 1/13 đề).
  const trongSo: Record<string, number> = {};
  const demNhom: Record<string, number> = {};
  for (const c of cau) demNhom[c.nhom] = (demNhom[c.nhom] ?? 0) + 1;
  const nhom = Object.keys(demNhom);
  for (const k of nhom) trongSo[k] = nh.nguonPhanBo === 'DE_THAT' ? (nh.trongSoThat[k] ?? 0) : demNhom[k];
  // Nhóm chỉ có câu quiz (đề thật chưa từng ra) vẫn được ít nhất một phần nhỏ khi người học tự chọn nhóm.
  if (nhomChon?.length) for (const k of nhom) if (!trongSo[k]) trongSo[k] = 1;
  return { cau, trongSo };
}

// ── Tổng quan cho trang sảnh mô phỏng ────────────────────────────────
export async function tongQuan(courseCode: string, userId?: number) {
  const { cfg, course } = await layMon(courseCode);
  const nh = await layNganHang(course.id);
  const tatCa = khuTrung([...nh.cauThat, ...nh.cauQuiz]);
  const nhom = new Map<string, { nhom: string; ten: string; chuong: number | null; thuTu: number; deThat: number; nganHang: number; quiz: number }>();
  for (const c of tatCa) {
    const a = nhom.get(c.nhom) ?? { nhom: c.nhom, ten: c.nhomTen, chuong: c.chuong, thuTu: c.thuTu, deThat: nh.trongSoThat[c.nhom] ?? 0, nganHang: 0, quiz: 0 };
    a.nganHang += 1; if (c.nguon === 'QUIZ') a.quiz += 1;
    nhom.set(c.nhom, a);
  }

  const deTho = (await prisma.exam.findMany({
    where: { courseId: course.id, ...(await deHien()) },
    select: { id: true, kind: true, peType: true, code: true, title: true, durationMinutes: true, attachmentUrl: true, sortOrder: true, _count: { select: { questions: true } } },
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  })).map((e) => ({ ...e, thuc: kieuDe(e, cfg.courseCode, e._count.questions), so: hocKyDe(e)?.so ?? 0 }))
    .sort((a, b) => b.so - a.so || String(a.code).localeCompare(String(b.code), 'en', { numeric: true })); // kỳ mới trước, 2 trước 10 (EX-14)
  const deFe = deTho.filter((e) => e.thuc.kind === 'FE');
  const dePe = deTho.filter((e) => e.thuc.kind === 'PE');
  const peCodeLab = await prisma.codeExercise.findMany({
    where: { kind: 'pe', status: 'PUBLISHED', track: { slug: `${cfg.courseCode.toLowerCase()}-practice`, status: 'PUBLISHED' } },
    select: { id: true, slug: true, title: true, estimatedMinutes: true, gradeKind: true, testsJson: true },
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  });

  let dangDo: Array<{ id: number; mode: string; loai: string; tieuDe: string; startedAt: Date; expiresAt: Date | null }> = [];
  if (userId) {
    const rows = await prisma.examAttempt.findMany({
      where: { userId, status: 'IN_PROGRESS', mode: { in: MODES_MO_PHONG }, exam: { courseId: course.id } },
      select: { id: true, mode: true, startedAt: true, expiresAt: true, paper: true },
      orderBy: { id: 'desc' }, take: 10,
    });
    dangDo = rows.map((r) => {
      const p = r.paper as { loai?: string; title?: string; cau?: unknown[]; deThat?: { title?: string } } | null;
      return { id: r.id, mode: r.mode, loai: p?.loai ?? 'FE', tieuDe: p?.loai === 'PE' ? String(p.title ?? '') : p?.deThat?.title ? String(p.deThat.title) : `FE · ${Array.isArray(p?.cau) ? p!.cau.length : 0}`, startedAt: r.startedAt, expiresAt: r.expiresAt };
    });
  }

  return {
    courseCode: cfg.courseCode,
    course: { id: course.id, title: course.title, slug: course.slug },
    fe: cfg.fe,
    pe: cfg.pe,
    cloTen: cfg.cloTen,
    cloTheoChuong: cfg.cloTheoChuong,
    huongDanMoiTruong: cfg.huongDanMoiTruong,
    loaiPe: cfg.loaiPe,
    nganHang: {
      deThat: nh.cauThat.length,
      quiz: nh.cauQuiz.length,
      sauKhuTrung: tatCa.length,
      nguonPhanBo: nh.nguonPhanBo,
      nhom: [...nhom.values()].sort((a, b) => a.thuTu - b.thuTu),
    },
    deFe: deFe.filter((e) => e._count.questions > 0)
      .map((e) => ({ id: e.id, code: e.code, tieuDe: e.title, nhan: nhanDe(e), soCau: e._count.questions, phut: e.durationMinutes || cfg.fe.phut })),
    // Đề PE THẬT (Exam Room, có ảnh giao diện demo như tờ đề) đứng trước; đề luyện tự soạn (Code Lab) sau.
    dePe: [
      ...dePe.map((e) => ({
        nguon: 'EXAM' as const, id: e.id, slug: null as string | null, tieuDe: e.title, nhan: nhanDe(e), phut: e.durationMinutes,
        coGiven: !!e.attachmentUrl, coMayCham: false, soCau: e._count.questions as number | null, code: e.code,
      })),
      ...peCodeLab.map((e) => ({
        nguon: 'CODELAB' as const, id: e.id, slug: e.slug, tieuDe: e.title, nhan: e.title, phut: e.estimatedMinutes || cfg.pe.phut,
        coGiven: true, coMayCham: coMayChamTrinhDuyet(e.testsJson, e.gradeKind), soCau: null as number | null, code: null as string | null,
      })),
    ],
    dangDo,
  };
}

// ── FE: tạo đề trộn ───────────────────────────────────────────────────
export interface TuyChonFe { soCau?: number; phut?: number; cheDo?: 'thi' | 'luyen' | 'cuongmini'; nguon?: NguonNganHang; nhom?: string[]; deId?: number; /** Ôn lại đúng các câu này (câu sai của một lượt, câu trong sổ tay). */ cauIds?: number[] }

export async function batDauFe(userId: number, courseCode: string, o: TuyChonFe, rand: () => number = Math.random) {
  const { cfg, course } = await layMon(courseCode);
  const soCau = Math.min(Math.max(Math.floor(Number(o.soCau) || cfg.fe.soCau), 5), 100);
  const phut = Math.min(Math.max(Math.floor(Number(o.phut) || cfg.fe.phut), 5), 180);
  const cungAi = o.cheDo === 'cuongmini'; // học cùng CuongMini = luyện, thêm quyền hỏi AI về từng câu
  const cheDo = o.cheDo === 'luyen' || cungAi ? 'luyen' : 'thi';
  const nguon: NguonNganHang = o.nguon === 'real' || o.nguon === 'quiz' ? o.nguon : 'mix';
  const nhomChon = Array.isArray(o.nhom) ? o.nhom.map(String).filter((x) => /^(s\d+|khac)$/.test(x)).slice(0, 40) : undefined;

  const nh = await layNganHang(course.id);
  // Luyện cho xem đáp án ngay ⇒ bỏ câu của đề đang thi tính giờ chưa nộp.
  const dangThi = cheDo === 'luyen' ? await deDangThi(userId) : null;
  let paper: PaperFe;
  let phutDe = phut;
  const deId = Number(o.deId);
  const cauIds = cheDo === 'luyen' && Array.isArray(o.cauIds) ? [...new Set(o.cauIds.map(Number).filter((x) => Number.isInteger(x) && x !== 0))].slice(0, 100) : [];
  if (cauIds.length) {
    const ds = await cauTheoMa(cauIds, course.id, cfg.courseCode, nh);
    const duoc = dangThi ? ds.filter((c) => !dangThi.coCau({ ...c, examId: c.deId })) : ds;
    if (dangThi && ds.length && !duoc.length) throw loiDangThi(dangThi);
    if (!duoc.length) throw new AppError('Các câu này không còn trong kho đề.', 404);
    const dem = new Map<string, { nhom: string; ten: string; soCau: number }>();
    for (const c of duoc) { const x = dem.get(c.nhom) ?? { nhom: c.nhom, ten: c.nhomTen, soCau: 0 }; x.soCau += 1; dem.set(c.nhom, x); }
    paper = {
      loai: 'FE', courseCode: cfg.courseCode, nguonNganHang: 'mix', nguonPhanBo: nh.nguonPhanBo, phanBo: [...dem.values()], thangDiem: cfg.fe.thangDiem, diemDat: cfg.fe.diemDat, onLai: true,
      cau: duoc.map((c): CauPaper => ({ ...c, clo: c.chuong != null ? (cfg.cloTheoChuong[c.chuong] ?? []) : [], points: 1 })),
    };
  } else if (Number.isInteger(deId) && deId > 0) {
    // Nguyên MỘT đề FE thật, đúng thứ tự câu (không trộn) — kể cả đề chỉ có ảnh trang đề gốc (EX-02).
    const tho = await prisma.exam.findFirst({
      where: { id: deId, courseId: course.id, ...(await deHien()) },
      include: { questions: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] } },
    });
    const de = tho && chuanDeAnh(tho, cfg.courseCode);
    if (!de || de.kind !== 'FE') throw new AppError('Không tìm thấy đề FE', 404);
    if (dangThi?.coDe(de.id)) throw loiDangThi(dangThi);
    const theoId = new Map(nh.cauThat.map((c) => [c.id, c]));
    const cauDe: Array<CauNganHang & Pick<CauPaper, 'chiAnh' | 'phaiChon' | 'anhChe'>> = de.questions.flatMap((q, i) => {
      if (q.kind !== 'MCQ') return [];
      if (!laCauAnh(q)) { const c = theoId.get(q.id); return c ? [c] : []; }
      return [cauAnhSangPaper(q, cfg.courseCode, de, i)];
    });
    if (!cauDe.length) throw new AppError('Đề này chưa có câu trắc nghiệm', 400);
    const dem = new Map<string, { nhom: string; ten: string; thuTu: number; soCau: number }>();
    for (const c of cauDe) { const x = dem.get(c.nhom) ?? { nhom: c.nhom, ten: c.nhomTen, thuTu: c.thuTu, soCau: 0 }; x.soCau += 1; dem.set(c.nhom, x); }
    if (!o.phut) phutDe = de.durationMinutes || cfg.fe.phut;
    paper = {
      loai: 'FE', courseCode: cfg.courseCode, nguonNganHang: 'real', nguonPhanBo: nh.nguonPhanBo,
      phanBo: [...dem.values()].sort((a, b) => a.thuTu - b.thuTu).map(({ nhom, ten, soCau: n }) => ({ nhom, ten, soCau: n })),
      deThat: { id: de.id, code: de.code, title: de.title, nhan: nhanDe(de) },
      thangDiem: cfg.fe.thangDiem, diemDat: cfg.fe.diemDat,
      cau: cauDe.map((c): CauPaper => ({ ...c, clo: c.chuong != null ? (cfg.cloTheoChuong[c.chuong] ?? []) : [], points: 1 })),
    };
  } else {
    const { cau: caKho, trongSo } = chonNganHang(nh, nguon, nhomChon);
    const cau = dangThi ? caKho.filter((c) => !dangThi.coCau({ ...c, examId: c.deId })) : caKho;
    if (dangThi && cau.length < 3 && caKho.length >= 3) throw loiDangThi(dangThi);
    if (cau.length < 3) throw new AppError('Ngân hàng chưa đủ câu cho lựa chọn này (cần ít nhất 3 câu).', 400);
    const boc = bocDe(cau, trongSo, soCau, rand);
    paper = {
      loai: 'FE', courseCode: cfg.courseCode, nguonNganHang: nguon,
      nguonPhanBo: nh.nguonPhanBo, phanBo: boc.phanBo,
      thangDiem: cfg.fe.thangDiem, diemDat: cfg.fe.diemDat,
      cau: boc.cau.map((c): CauPaper => ({ ...c, clo: c.chuong != null ? (cfg.cloTheoChuong[c.chuong] ?? []) : [], points: 1 })),
    };
  }
  const examId = await layDeNeo(course.id, 'FE', cfg.courseCode);
  const now = Date.now();
  const a = await prisma.examAttempt.create({
    data: {
      userId, examId, status: 'IN_PROGRESS', startedAt: new Date(now),
      expiresAt: cheDo === 'thi' ? new Date(now + phutDe * 60_000) : null,
      answers: {}, gradingMode: 'AUTO',
      mode: cheDo === 'thi' ? MODE_THI : MODE_LUYEN, aiAssisted: cungAi,
      paper: paper as object,
      progress: { flags: [], idx: 0, daKiem: [] },
    },
    select: { id: true },
  });
  return { attemptId: a.id, soCau: paper.cau.length, phanBo: paper.phanBo, nguonPhanBo: paper.nguonPhanBo };
}

/** Câu theo mã, giữ thứ tự gửi lên. Câu ảnh phải lấy qua cả đề vì phương án và đáp án đọc theo vị trí trang. */
async function cauTheoMa(ids: number[], courseId: number, courseCode: string, nh: Awaited<ReturnType<typeof layNganHang>>): Promise<Array<CauNganHang & Pick<CauPaper, 'chiAnh' | 'phaiChon' | 'anhChe'>>> {
  const co = new Map<number, CauNganHang & Pick<CauPaper, 'chiAnh' | 'phaiChon' | 'anhChe'>>([...nh.cauThat, ...nh.cauQuiz].map((c) => [c.id, c]));
  const thieu = ids.filter((x) => x > 0 && !co.has(x));
  const des = thieu.length ? await prisma.exam.findMany({ where: { courseId, ...(await deHien()), questions: { some: { id: { in: thieu } } } }, include: { questions: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] } } }) : [];
  for (const tho of des) {
    const de = chuanDeAnh(tho, courseCode);
    de.questions.forEach((q, i) => { if (q.kind === 'MCQ' && laCauAnh(q)) co.set(q.id, cauAnhSangPaper(q, courseCode, de, i)); });
  }
  return ids.flatMap((x) => { const c = co.get(x); return c ? [c] : []; });
}
const cauAnhSangPaper = (q: { id: number; prompt: string; imageUrl: string | null; options: unknown; correctIndexes: number[]; explanation: string | null }, courseCode: string, de: { id: number; code: string | null; questions: unknown[] }, i: number) => ({
  id: q.id, nguon: 'DE_THAT' as const, prompt: q.prompt, imageUrl: q.imageUrl, options: q.options as Array<{ text: string }>, correctIndexes: q.correctIndexes,
  explanation: q.explanation, nhom: NHOM_KHAC, nhomTen: 'Not sorted into a chapter yet|||Chưa phân chương', chuong: null, thuTu: 9999, deId: de.id,
  chiAnh: true, anhChe: (q as { anhChe?: string | null }).anhChe ?? null, phaiChon: soPhaiChon(courseCode, de.code, i, de.questions.length),
});

async function layLuotMoPhong(attemptId: number, userId: number) {
  const a = await prisma.examAttempt.findUnique({ where: { id: attemptId } });
  if (!a || a.userId !== userId) throw new AppError('Không tìm thấy bài thi', 404);
  if (!laMoPhong(a.mode) || !a.paper) throw new AppError('Đây không phải lượt thi mô phỏng', 400);
  return a;
}

const monCuaDe = async (examId: number) => (await prisma.exam.findUnique({ where: { id: examId }, select: { courseId: true } }))?.courseId;

type Progress = { flags?: number[]; idx?: number; daKiem?: number[]; [k: string]: unknown };

/** Câu cho lúc làm bài: ẩn đáp án (luyện: câu đã kiểm thì kèm đáp án + giải thích). */
function cauDeLam(paper: PaperFe, daKiem: Set<number>) {
  return paper.cau.map((c) => ({
    id: c.id, prompt: c.prompt, imageUrl: daKiem.has(c.id) ? c.imageUrl : c.anhChe ?? c.imageUrl, options: c.options,
    selectCount: c.correctIndexes.length || c.phaiChon || 1,
    multiSelect: c.correctIndexes.length > 1 || (!c.correctIndexes.length && c.phaiChon !== 1),
    chiAnh: !!c.chiAnh, coDapAn: c.correctIndexes.length > 0,
    nhomTen: c.nhomTen, chuong: c.chuong,
    ...(daKiem.has(c.id) ? { daKiem: true, correctIndexes: c.correctIndexes, explanation: c.explanation } : {}),
  }));
}

export async function layDeFe(attemptId: number, userId: number) {
  let a = await layLuotMoPhong(attemptId, userId);
  const paper = a.paper as unknown as PaperFe;
  if (paper.loai !== 'FE') throw new AppError('Lượt này là PE', 400);
  // Hết giờ mà chưa nộp ⇒ máy chủ tự nộp bằng bài đã tự lưu (như phòng thi thật thu bài).
  if (a.status === 'IN_PROGRESS' && a.expiresAt && Date.now() > a.expiresAt.getTime() + AN_HAN_MS) {
    await chotFe(a.id, paper, (a.answers ?? {}) as Record<string, number[]>, { tuNop: 'may-chu' }, thoiGianLamGiay(a));
    a = await layLuotMoPhong(attemptId, userId);
  }
  const progress = (a.progress ?? {}) as Progress;
  const daKiem = new Set((progress.daKiem ?? []).map(Number));
  const cau = daKiem.size ? await themTraiDapAn(await monCuaDe(a.examId), userId, paper.cau) : paper.cau; // chỉ câu đã kiểm mới trả lời giải
  return {
    attempt: {
      id: a.id, mode: a.mode, status: a.status, startedAt: a.startedAt, expiresAt: a.expiresAt, serverNow: new Date(),
    },
    paper: { courseCode: paper.courseCode, thangDiem: paper.thangDiem, diemDat: paper.diemDat, phanBo: paper.phanBo, nguonPhanBo: paper.nguonPhanBo, nguonNganHang: paper.nguonNganHang },
    questions: cauDeLam({ ...paper, cau }, daKiem),
    answers: (a.answers ?? {}) as Record<string, number[]>,
    progress: { flags: (progress.flags ?? []).map(Number), idx: Number(progress.idx) || 0 },
  };
}

/** Tự lưu giữa giờ — dùng chung cho lượt STANDARD (đề cố định) lẫn lượt mô phỏng FE. */
export async function luuTienDo(attemptId: number, userId: number, body: { answers?: unknown; codeAnswers?: unknown; flags?: unknown; idx?: unknown }) {
  const a = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: { exam: { include: { questions: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] }, course: { select: { courseCode: true } } } } },
  });
  if (!a || a.userId !== userId) throw new AppError('Không tìm thấy bài thi', 404);
  if (a.status !== 'IN_PROGRESS') throw new AppError('Bài thi đã nộp rồi', 409);
  if (a.expiresAt && Date.now() > a.expiresAt.getTime() + AN_HAN_MS) throw new AppError('Đã hết giờ làm bài', 409);

  const paper = a.paper as unknown as PaperFe | PaperPe | null;
  if (paper && paper.loai === 'PE') throw new AppError('Lượt PE không tự lưu đáp án', 400);
  const cauDe = chuanDeAnh(a.exam, a.exam.course?.courseCode).questions;
  const cau = paper ? paper.cau.map((c) => ({ id: c.id, options: c.options })) : cauDe.filter((q) => q.kind === 'MCQ').map((q) => ({ id: q.id, options: Array.isArray(q.options) ? q.options as unknown[] : [] }));
  let answers: Record<string, unknown> = locTraLoi(cau, body.answers);
  // Luyện: câu đã "Kiểm tra" thì khoá đáp án — không đổi được sau khi đã xem đúng/sai.
  const progressCu = (a.progress ?? {}) as Progress;
  if (a.mode === MODE_LUYEN) {
    const cu = (a.answers ?? {}) as Record<string, number[]>;
    for (const id of progressCu.daKiem ?? []) if (cu[String(id)]) answers[String(id)] = cu[String(id)];
  }
  // Câu lập trình trong đề Progress Test (lượt STANDARD): giữ code đang gõ (trần 20k ký tự/câu).
  if (!paper && body.codeAnswers && typeof body.codeAnswers === 'object') {
    const codeIds = new Set(a.exam.questions.filter((q) => q.kind === 'CODE').map((q) => String(q.id)));
    for (const [k, v] of Object.entries(body.codeAnswers as Record<string, unknown>)) {
      if (codeIds.has(k) && typeof v === 'string') answers = { ...answers, [k]: v.slice(0, 20_000) };
    }
  }
  const idsHopLe = new Set(cau.map((c) => c.id));
  const flags = Array.isArray(body.flags) ? [...new Set(body.flags.map(Number).filter((x) => idsHopLe.has(x) || (!paper && Number.isInteger(x))))].slice(0, 200) : progressCu.flags ?? [];
  const idx = Math.max(0, Math.min(500, Math.floor(Number(body.idx) || 0)));
  await prisma.examAttempt.update({
    where: { id: attemptId },
    data: { answers: answers as object, progress: { ...progressCu, flags, idx, savedAt: new Date().toISOString() } as object },
  });
  return { savedAt: new Date() };
}

/** Bài đã tự lưu của một lượt STANDARD (để "Tiếp tục bài thi" không mất đáp án). */
export async function baiDaLuu(attemptId: number) {
  const a = await prisma.examAttempt.findUnique({ where: { id: attemptId }, select: { answers: true, progress: true } });
  const p = (a?.progress ?? {}) as Progress;
  const thuTuCau = Array.isArray(p.thuTuCau) ? (p.thuTuCau as unknown[]).map(Number).filter(Number.isInteger) : null; // đảo câu (12/12/2026)
  return { answers: (a?.answers ?? {}) as Record<string, unknown>, flags: (p.flags ?? []).map(Number), idx: Number(p.idx) || 0, thuTuCau };
}

/** Làm lại: bỏ dấu đã kiểm và lựa chọn cũ của các câu (phòng ôn, không tính giờ). */
export async function lamLaiCau(attemptId: number, userId: number, ids: unknown) {
  const a = await prisma.examAttempt.findUnique({ where: { id: attemptId }, select: { userId: true, status: true, expiresAt: true, answers: true, progress: true } });
  if (!a || a.userId !== userId) throw new AppError('Không tìm thấy bài thi', 404);
  if (a.status !== 'IN_PROGRESS') throw new AppError('Bài đã nộp', 409);
  if (a.expiresAt) throw new AppError('Chỉ làm lại được ở phòng ôn không tính giờ', 403);
  const bo = new Set((Array.isArray(ids) ? ids : []).map(Number).filter(Number.isInteger));
  const p = (a.progress ?? {}) as Progress;
  await prisma.examAttempt.update({ where: { id: attemptId }, data: {
    answers: Object.fromEntries(Object.entries((a.answers ?? {}) as Record<string, unknown>).filter(([k]) => !bo.has(Number(k)))) as object,
    progress: { ...p, daKiem: (p.daKiem ?? []).map(Number).filter((x) => !bo.has(x)) } as object,
  } });
  return { soCau: bo.size };
}

/** Chế độ luyện: kiểm MỘT câu ngay (khoá đáp án câu đó, trả đáp án + giải thích). */
export async function kiemCauLuyen(attemptId: number, userId: number, questionId: number, selectedRaw: unknown) {
  const a = await layLuotMoPhong(attemptId, userId);
  if (a.mode !== MODE_LUYEN) throw new AppError('Chỉ chế độ luyện mới xem đáp án từng câu', 403);
  if (a.status !== 'IN_PROGRESS') throw new AppError('Bài đã nộp', 409);
  const paper = a.paper as unknown as PaperFe;
  const c = paper.cau.find((x) => x.id === questionId);
  if (!c) throw new AppError('Không có câu này trong đề', 404);
  await chanCauDangThi(userId, { ...c, examId: c.deId });
  const answers = (a.answers ?? {}) as Record<string, number[]>;
  const progress = (a.progress ?? {}) as Progress;
  const daKiem = new Set((progress.daKiem ?? []).map(Number));
  let selected = answers[String(questionId)] ?? [];
  if (!daKiem.has(questionId)) {
    selected = locTraLoi([{ id: c.id, options: c.options }], { [String(c.id)]: selectedRaw })[String(c.id)] ?? [];
    if (!selected.length && !a.aiAssisted) throw new AppError('Chọn đáp án trước khi kiểm tra', 400); // phòng CuongMini có nút Hiện đáp án
    daKiem.add(questionId);
    await prisma.examAttempt.update({
      where: { id: a.id },
      data: { answers: { ...answers, [String(questionId)]: selected } as object, progress: { ...progress, daKiem: [...daKiem] } as object },
    });
  }
  const correct = c.correctIndexes.length && selected.length ? chamPaperFe({ ...paper, cau: [c] }, { [String(c.id)]: selected }).correctCount === 1 : null;
  const [kem] = await themTraiDapAn(await monCuaDe(a.examId), userId, [c]);
  return { questionId, selected, correct, coDapAn: c.correctIndexes.length > 0, correctIndexes: c.correctIndexes, explanation: kem.explanation };
}

async function chotFe(attemptId: number, paper: PaperFe, answers: Record<string, number[]>, integrity: unknown, timeSpentSeconds: number) {
  const traLoi = locTraLoi(paper.cau.map((c) => ({ id: c.id, options: c.options })), answers);
  const kq = chamPaperFe(paper, traLoi);
  const dungTheoId = new Map(kq.perQuestion.map((p) => [p.questionId, 'correct' in p ? p.correct : undefined]));
  const tk = thongKe(paper.cau.filter((c) => dungTheoId.get(c.id) !== undefined).map((c) => ({ nhom: c.nhom, nhomTen: c.nhomTen, thuTu: c.thuTu, clo: c.clo, dung: !!dungTheoId.get(c.id) })));
  await prisma.examAttempt.update({
    where: { id: attemptId },
    data: {
      status: kq.score == null ? 'SUBMITTED' : 'GRADED', submittedAt: new Date(),
      timeSpentSeconds,
      score: kq.score, maxScore: paper.thangDiem, passed: kq.passed,
      answers: traLoi as object,
      feedback: { perQuestion: kq.perQuestion, correctCount: kq.correctCount, total: kq.total, thongKe: tk, ...(kq.chuaCoDapAn ? { chuaCoDapAn: kq.chuaCoDapAn } : {}) } as object,
      integritySignals: (integrity ?? undefined) as object | undefined,
    },
  });
}

export async function nopFe(attemptId: number, userId: number, body: { answers?: unknown; integritySignals?: unknown }) {
  const a = await layLuotMoPhong(attemptId, userId);
  if (a.status !== 'IN_PROGRESS') throw new AppError('Bài thi đã nộp rồi', 409);
  const paper = a.paper as unknown as PaperFe;
  if (paper.loai !== 'FE') throw new AppError('Lượt này là PE', 400);
  // Quá giờ + ân hạn ⇒ chỉ nhận bản đã tự lưu (không nhận đáp án sửa sau giờ).
  const quaGio = !!a.expiresAt && Date.now() > a.expiresAt.getTime() + AN_HAN_MS;
  let answers = (quaGio ? a.answers : body.answers ?? a.answers) as Record<string, number[]>;
  if (a.mode === MODE_LUYEN) {
    const cu = (a.answers ?? {}) as Record<string, number[]>;
    const daKiem = ((a.progress ?? {}) as Progress).daKiem ?? [];
    answers = { ...(answers ?? {}) };
    for (const id of daKiem) if (cu[String(id)]) answers[String(id)] = cu[String(id)];
  }
  const sig = body.integritySignals && typeof body.integritySignals === 'object' ? { ...(body.integritySignals as object), ...(quaGio ? { quaGio: true } : {}) } : (quaGio ? { quaGio: true } : undefined);
  await chotFe(a.id, paper, answers ?? {}, sig, thoiGianLamGiay(a));
  return { attemptId: a.id };
}

// ── Xem lại (gọi từ exam.service.buildReview khi lượt có paper) ──────
export function xemLaiMoPhong(attempt: {
  id: number; examId: number; status: string; startedAt: Date; submittedAt: Date | null; timeSpentSeconds: number;
  score: unknown; maxScore: unknown; passed: boolean | null; gradingMode: string; feedback: unknown; answers: unknown; mode: string; paper: unknown;
}, examHeader: Record<string, unknown>) {
  const paper = attempt.paper as PaperFe | PaperPe;
  const answers = (attempt.answers ?? {}) as Record<string, unknown>;
  const feedback = (attempt.feedback ?? {}) as Record<string, unknown>;
  const daNop = attempt.status !== 'IN_PROGRESS';
  const cfg = cauHinhMon(paper.courseCode);
  const base = {
    attempt: {
      id: attempt.id, examId: attempt.examId, status: attempt.status,
      startedAt: attempt.startedAt, submittedAt: attempt.submittedAt, timeSpentSeconds: attempt.timeSpentSeconds,
      score: attempt.score == null ? null : num(attempt.score), maxScore: attempt.maxScore == null ? null : num(attempt.maxScore),
      passed: attempt.passed, gradingMode: attempt.gradingMode, feedback: daNop ? feedback : {},
    },
    mock: { mode: attempt.mode, loai: paper.loai, courseCode: paper.courseCode, cloTen: cfg?.cloTen ?? {} },
    examBookmarked: false,
  };
  if (paper.loai === 'FE') {
    return {
      ...base,
      exam: { ...examHeader, code: paper.deThat?.code ?? null, title: paper.deThat?.title ?? `${paper.courseCode}: mixed paper, ${paper.cau.length} questions|||${paper.courseCode}: đề trộn ${paper.cau.length} câu`, nhan: paper.deThat?.nhan ?? null, deThatId: paper.deThat?.id ?? null, thamKhao: paper.cau.some((c) => c.chiAnh && c.correctIndexes.length > 0), totalPoints: paper.thangDiem, passMark: diemDatCuaLuot(paper.thangDiem, base.attempt.score, attempt.passed), kind: 'FE', peType: null },
      chapterStats: (feedback.thongKe as unknown) ?? null,
      questions: paper.cau.map((c, i) => ({
        id: c.id, kind: 'MCQ', sortOrder: i, points: c.points, prompt: c.prompt, imageUrl: daNop ? c.imageUrl : c.anhChe ?? c.imageUrl,
        options: c.options,
        correctIndexes: daNop ? c.correctIndexes : [],
        explanation: daNop ? c.explanation : null,
        language: null, starterCode: null, sampleSolution: null, expectedOutput: null, rubric: null, speakingPrompts: null,
        myAnswer: answers[String(c.id)] ?? null,
        // Câu quiz Academy không có dòng ExamQuestion (id âm) ⇒ không lưu sổ tay / bình luận được.
        bookmarked: false, bookmarkNote: null, canSave: c.id > 0, chiAnh: !!c.chiAnh,
        chapter: { key: c.nhom, title: c.nhomTen, clo: c.clo }, source: c.nguon,
      })),
    };
  }
  return {
    ...base,
    exam: { ...examHeader, title: paper.title, code: paper.code, totalPoints: paper.thangDiem, passMark: diemDatCuaLuot(paper.thangDiem, base.attempt.score, attempt.passed), kind: 'PE', peType: 'CODE' },
    chapterStats: null,
    questions: paper.cau.map((c, i) => ({
      id: c.id, kind: 'CODE', sortOrder: i, points: c.points, prompt: c.prompt, imageUrl: c.imageUrl,
      options: null, correctIndexes: [], explanation: null, language: 'javascript', starterCode: null,
      sampleSolution: daNop ? c.sampleSolution : null, expectedOutput: null, rubric: daNop ? c.rubric : null, speakingPrompts: null,
      myAnswer: null, bookmarked: false, bookmarkNote: null, canSave: false,
    })),
  };
}

/** Thống kê chương/CLO cho lượt FE STANDARD (đề thật) — từ sectionId của câu. */
export function thongKeDeThat(
  questions: Array<{ id: number; kind: string; sectionId: number | null }>,
  perQuestion: Array<{ questionId: number; correct?: boolean }>,
  sections: Array<{ id: number; title: string; sortOrder: number }>,
  courseCode: string | null,
) {
  const cfg = cauHinhMon(courseCode);
  const sec = new Map(sections.map((s) => [s.id, s]));
  const dung = new Map(perQuestion.map((p) => [p.questionId, !!p.correct]));
  const items = questions.filter((q) => q.kind === 'MCQ' && dung.has(q.id)).map((q) => {
    const s = q.sectionId != null ? sec.get(q.sectionId) : undefined;
    const ch = s ? chuongTuTieuDe(s.title) : null;
    return {
      nhom: s && !laMucKhongPhaiChuong(s.title) ? `s${s.id}` : NHOM_KHAC,
      nhomTen: s && !laMucKhongPhaiChuong(s.title) ? s.title : 'Not sorted into a chapter yet|||Chưa phân chương',
      thuTu: s?.sortOrder ?? 9999,
      clo: ch != null && cfg ? cfg.cloTheoChuong[ch] ?? [] : [],
      dung: !!dung.get(q.id),
    };
  });
  if (!items.some((i) => i.nhom !== NHOM_KHAC)) return null;
  return thongKe(items);
}

// ── Lịch sử + tiến bộ ─────────────────────────────────────────────────
export async function lichSu(courseCode: string, userId: number) {
  const { cfg, course } = await layMon(courseCode);
  const rows = await prisma.examAttempt.findMany({
    where: { userId, status: { in: ['GRADED', 'SUBMITTED', 'EXPIRED'] }, aiAssisted: false, exam: { courseId: course.id } },
    select: { id: true, mode: true, status: true, score: true, maxScore: true, passed: true, submittedAt: true, timeSpentSeconds: true, feedback: true, exam: { select: { kind: true, peType: true, code: true, title: true } }, paper: true },
    orderBy: { id: 'desc' }, take: 60,
  });
  const luot = rows.map((r) => {
    const p = r.paper as { loai?: string; title?: string; cau?: unknown[]; deThat?: { title?: string; nhan?: string } } | null;
    const kind = p?.loai ?? (loaiDe(r.exam) === 'PE' ? 'PE' : 'FE');
    return {
      id: r.id, mode: r.mode, kind, status: r.status,
      score: r.score == null ? null : num(r.score), maxScore: r.maxScore == null ? null : num(r.maxScore), passed: r.passed,
      at: r.submittedAt, timeSpentSeconds: r.timeSpentSeconds,
      tieuDe: p ? (p.loai === 'PE' ? String(p.title ?? '') : p.deThat?.title ? String(p.deThat.nhan ?? p.deThat.title) : `Mixed paper, ${Array.isArray(p.cau) ? p.cau.length : 0} questions|||Đề trộn ${Array.isArray(p.cau) ? p.cau.length : 0} câu`) : nhanDe(r.exam),
      code: r.exam.code,
    };
  }).reverse();

  // Điểm yếu theo chương: cộng dồn thống kê của ≤ 10 lượt FE mô phỏng gần nhất.
  const gop = new Map<string, { khoa: string; ten: string; dung: number; tong: number; thuTu: number }>();
  const gopClo = new Map<string, { khoa: string; ten: string; dung: number; tong: number; thuTu: number }>();
  let dem = 0;
  for (const r of rows) {
    const tk = (r.feedback as { thongKe?: { theoChuong?: Array<{ khoa: string; ten: string; dung: number; tong: number; thuTu: number }>; theoClo?: Array<{ khoa: string; ten: string; dung: number; tong: number; thuTu: number }> } } | null)?.thongKe;
    if (!tk?.theoChuong) continue;
    if (++dem > 10) break;
    for (const [m, ds] of [[gop, tk.theoChuong], [gopClo, tk.theoClo ?? []]] as const) {
      for (const x of ds) {
        const a = m.get(x.khoa) ?? { khoa: x.khoa, ten: x.ten, dung: 0, tong: 0, thuTu: x.thuTu };
        a.dung += x.dung; a.tong += x.tong; m.set(x.khoa, a);
      }
    }
  }
  const xong = (m: typeof gop) => [...m.values()].map((x) => ({ ...x, tiLe: x.tong ? Math.round((x.dung / x.tong) * 100) : 0 })).sort((a, b) => a.thuTu - b.thuTu);
  return { courseCode: cfg.courseCode, diemDatFe: cfg.fe.diemDat, diemDatPe: cfg.pe.diemDat, luot, theoChuong: xong(gop), theoClo: xong(gopClo), soLuotGop: Math.min(dem, 10) };
}

// ── PE ────────────────────────────────────────────────────────────────
type RubricRaw = Array<{ id?: string; criterion?: string; maxScore?: number; weight?: number }>;

function rubricChuan(r: unknown, points: number): Array<{ id: string; criterion: string; maxScore: number }> {
  const ds = Array.isArray(r) ? (r as RubricRaw) : [];
  const out = ds.map((c, i) => ({ id: String(c.id ?? `c${i + 1}`), criterion: String(c.criterion ?? ''), maxScore: Math.max(0, Number(c.maxScore ?? c.weight ?? 1) || 0) }))
    .filter((c) => c.criterion && c.maxScore > 0);
  return out.length ? out : [{ id: 'all', criterion: 'The question works as the paper describes|||Câu này chạy đúng như đề mô tả', maxScore: points }];
}

export async function batDauPe(userId: number, courseCode: string, o: { examId?: unknown; exerciseId?: unknown; cheDo?: unknown }) {
  const { cfg, course } = await layMon(courseCode);
  const cheDo = o.cheDo === 'luyen' ? 'luyen' : 'thi';
  let paper: PaperPe;
  let examId: number;
  if (o.exerciseId != null) {
    const e = await prisma.codeExercise.findFirst({
      where: { id: Number(o.exerciseId), kind: 'pe', status: 'PUBLISHED', track: { slug: `${cfg.courseCode.toLowerCase()}-practice` } },
      select: { id: true, slug: true, title: true, problemHtml: true, problemHtmlVi: true, estimatedMinutes: true, starterCodeJson: true, testsJson: true, gradeKind: true, solutionCodeJson: true },
    });
    if (!e) throw new AppError('Không tìm thấy đề PE', 404);
    const tj = (e.testsJson ?? {}) as { thangDiem?: Array<{ ma?: string; ten?: string; diem?: number; moTa?: string }>; jsonServer?: { db?: unknown } };
    const rubric = (tj.thangDiem ?? []).map((t) => ({ id: String(t.ma ?? ''), criterion: String(t.ten ?? t.ma ?? '') + (t.moTa ? ` — ${t.moTa}` : ''), maxScore: Number(t.diem) || 0 })).filter((t) => t.id && t.maxScore > 0);
    const tongDiem = rubric.reduce((s, r) => s + r.maxScore, 0) || cfg.pe.thangDiem;
    const prompt = `<div class="ml-en">${e.problemHtml ?? ''}</div><div class="ml-vi">${e.problemHtmlVi || e.problemHtml || ''}</div>`;
    const files = Array.isArray(e.starterCodeJson) ? (e.starterCodeJson as Array<{ name?: string; code?: string }>).map((f) => ({ name: String(f.name ?? ''), code: String(f.code ?? '') })).filter((f) => f.name) : [];
    const loiGiai = Array.isArray(e.solutionCodeJson) ? (e.solutionCodeJson as Array<{ name?: string; code?: string }>).map((f) => `// ===== ${f.name} =====\n${f.code ?? ''}`).join('\n\n') : null;
    paper = {
      loai: 'PE', courseCode: cfg.courseCode, nguon: 'CODELAB', examId: null, exerciseId: e.id, exerciseSlug: e.slug,
      title: e.title, code: null, durationMinutes: e.estimatedMinutes || cfg.pe.phut,
      thangDiem: cfg.pe.thangDiem, diemDat: cfg.pe.diemDat, attachmentUrl: null, attachmentName: `${e.slug}-given.zip`,
      given: { files, db: tj.jsonServer?.db ?? null },
      coMayCham: coMayChamTrinhDuyet(e.testsJson, e.gradeKind),
      cau: [{ id: 1, prompt, points: tongDiem, imageUrl: null, rubric: rubric.length ? rubric : rubricChuan(null, tongDiem), sampleSolution: loiGiai || null }],
    };
    examId = await layDeNeo(course.id, 'PE', cfg.courseCode);
  } else {
    const ex = await prisma.exam.findFirst({
      where: { id: Number(o.examId), courseId: course.id, kind: 'PE', ...(await deHien()) },
      include: { questions: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] } },
    });
    if (!ex) throw new AppError('Không tìm thấy đề PE', 404);
    if (kieuDe(ex, cfg.courseCode, ex.questions.length).kind === 'FE') throw new AppError('Đề này là đề trắc nghiệm, mở ở phòng thi FE.', 400);
    if (!ex.questions.length) throw new AppError('Đề này chưa có câu hỏi.', 400);
    if (cheDo === 'luyen') await chanDeDangThi(userId, ex.id); // nộp bài luyện là thấy lời giải mẫu
    paper = {
      loai: 'PE', courseCode: cfg.courseCode, nguon: 'EXAM', examId: ex.id, exerciseId: null, exerciseSlug: null,
      title: ex.title, code: ex.code, durationMinutes: ex.durationMinutes || cfg.pe.phut,
      thangDiem: num(ex.totalPoints) || cfg.pe.thangDiem, diemDat: diemDat(num(ex.totalPoints) || cfg.pe.thangDiem),
      attachmentUrl: ex.attachmentUrl, attachmentName: ex.attachmentName, given: null, coMayCham: false,
      cau: ex.questions.map((q) => ({ id: q.id, prompt: q.prompt, points: num(q.points), imageUrl: q.imageUrl, rubric: rubricChuan(q.rubric, num(q.points)), sampleSolution: q.sampleSolution })),
    };
    examId = ex.id;
  }
  const now = Date.now();
  const a = await prisma.examAttempt.create({
    data: {
      userId, examId, status: 'IN_PROGRESS', startedAt: new Date(now),
      expiresAt: cheDo === 'thi' ? new Date(now + paper.durationMinutes * 60_000) : null,
      answers: {}, gradingMode: 'SELF', mode: cheDo === 'thi' ? MODE_THI : MODE_LUYEN,
      paper: paper as object, progress: {},
    },
    select: { id: true },
  });
  return { attemptId: a.id };
}

export async function layDePe(attemptId: number, userId: number) {
  const a = await layLuotMoPhong(attemptId, userId);
  const paper = a.paper as unknown as PaperPe;
  if (paper.loai !== 'PE') throw new AppError('Lượt này là FE', 400);
  const daNop = a.status !== 'IN_PROGRESS';
  const fb = (a.feedback ?? {}) as Record<string, unknown>;
  const cfg = cauHinhMon(paper.courseCode);
  return {
    attempt: {
      id: a.id, mode: a.mode, status: a.status, startedAt: a.startedAt, expiresAt: a.expiresAt, submittedAt: a.submittedAt,
      serverNow: new Date(), score: a.score == null ? null : num(a.score), passed: a.passed, gradingMode: a.gradingMode,
    },
    paper: {
      nguon: paper.nguon, title: paper.title, code: paper.code, durationMinutes: paper.durationMinutes,
      thangDiem: paper.thangDiem, diemDat: paper.diemDat, attachmentUrl: paper.attachmentUrl, attachmentName: paper.attachmentName,
      given: paper.given, coMayCham: paper.coMayCham, exerciseId: paper.exerciseId, exerciseSlug: paper.exerciseSlug,
      cau: paper.cau.map((c) => ({
        id: c.id, prompt: c.prompt, points: c.points, imageUrl: c.imageUrl,
        // Rubric chi tiết + lời giải chỉ hiện SAU khi nộp (lúc thi chỉ có đề + điểm từng câu như tờ đề).
        rubric: daNop ? c.rubric : null, sampleSolution: daNop ? c.sampleSolution : null,
      })),
    },
    huongDanMoiTruong: cfg?.huongDanMoiTruong ?? [],
    loaiPe: cfg?.loaiPe ?? 'node',
    ngon: ngonMon(paper.courseCode),
    nop: daNop ? (a.answers as Record<string, unknown>)?.nop ?? null : null,
    tuCham: fb.tuCham ?? null,
    chamTuDong: fb.chamTuDong ?? null,
    aiNhanXet: fb.aiNhanXet ?? null,
    aiConLuot: await aiConLuot(userId),
  };
}

/** Rút chữ mã nguồn từ zip (chỉ ĐỌC, không chạy) — để AI nhận xét tĩnh, trần 60k ký tự. */
export function rutMaNguon(zip: AdmZip, goc: string): { tep: string[]; ma: string } {
  const OK = /\.(js|jsx|ts|tsx|css|scss|json|html|md|java|jsp|xml|properties|cs|cshtml|razor|sql|py|kt|c|cpp|h|php)$/i;
  const BO = /(^|\/)(node_modules|\.git|build|dist|__MACOSX|coverage|target|bin|obj|out|\.idea|\.vs)\//;
  const tep: string[] = [];
  const phan: string[] = [];
  let tong = 0;
  for (const e of zip.getEntries()) {
    if (e.isDirectory) continue;
    const ten = e.entryName.replace(/\\/g, '/');
    if (!ten.startsWith(goc) || BO.test(ten) || /(^|\/)\._/.test(ten) || !OK.test(ten) || /package-lock\.json$|yarn\.lock$/.test(ten)) continue;
    const rel = ten.slice(goc.length);
    tep.push(rel);
    if (tong >= 60_000) continue;
    let s = '';
    try { s = e.getData().toString('utf8'); } catch { continue; }
    if (rel === 'database.json' || rel.endsWith('/database.json')) s = s.slice(0, 1500) + (s.length > 1500 ? '\n…' : '');
    if (s.length > 15_000) s = s.slice(0, 15_000) + '\n/* …truncated… */';
    tong += s.length;
    phan.push(`===== FILE: ${rel} =====\n${s}`);
  }
  // src/ trước để phần cắt (nếu có) rơi vào tệp phụ.
  phan.sort((a, b) => Number(!a.includes('FILE: src/')) - Number(!b.includes('FILE: src/')));
  return { tep, ma: phan.join('\n\n').slice(0, 60_000) };
}

export async function nopPeZip(attemptId: number, userId: number, file: { buffer: Buffer; originalname?: string; size?: number } | undefined) {
  const nopLuc = Date.now();
  const a = await layLuotMoPhong(attemptId, userId);
  const paper = a.paper as unknown as PaperPe;
  if (paper.loai !== 'PE') throw new AppError('Lượt này là FE', 400);
  if (a.status !== 'IN_PROGRESS') throw new AppError('Bài đã nộp rồi', 409);
  if (a.expiresAt && Date.now() > a.expiresAt.getTime() + AN_HAN_MS) {
    await prisma.examAttempt.update({ where: { id: a.id }, data: { status: 'EXPIRED', submittedAt: new Date(), timeSpentSeconds: thoiGianLamGiay(a), score: 0, maxScore: paper.thangDiem, passed: false } });
    throw new AppError('Đã hết giờ — bài nộp sau giờ không được nhận (như phòng thi thật). Bạn vẫn xem đề + tự chấm được ở lượt mới.', 409);
  }
  if (!file?.buffer?.length) throw new AppError('Chưa chọn file .zip để nộp', 400);
  if (!/\.zip$/i.test(file.originalname || '')) throw new AppError('Chỉ nhận file .zip', 400);
  if (file.buffer.length > ZIP_TRAN_BYTE) throw new AppError(`File quá lớn (${(file.buffer.length / 1048576).toFixed(1)} MB > 20 MB) — thường là còn node_modules. Xoá node_modules rồi nén lại.`, 400);
  if (file.buffer.subarray(0, 2).toString('latin1') !== 'PK') throw new AppError('File không phải .zip hợp lệ (có thể là .rar/.7z đổi đuôi). Hãy nén lại bằng ZIP.', 400);
  let zip: AdmZip;
  try { zip = new AdmZip(file.buffer); } catch { throw new AppError('File .zip không đọc được. Hãy nén lại và thử lần nữa.', 400); }
  const entries = zip.getEntries();
  if (entries.length > ZIP_TRAN_TEP) throw new AppError(`Zip có ${entries.length} tệp — quá nhiều (thường là còn node_modules).`, 400);
  const giaiNen = entries.reduce((s, e) => s + (Number(e.header.size) || 0), 0);
  if (giaiNen > ZIP_TRAN_GIAI_NEN) throw new AppError('Zip giải nén ra quá lớn (> 60 MB).', 400);
  const kiem = kiemTenTepZip(entries.map((e) => e.entryName), cauHinhMon(paper.courseCode)?.loaiPe ?? 'node');
  if (kiem.loi.length) throw new AppError(kiem.loi.map((l) => l.split('|||')[1] ?? l).join(' '), 400);

  const { tep, ma } = rutMaNguon(zip, kiem.goc ?? '');
  const stored = await putObject(`documents/exam/${userId}/mock-${attemptId}-${Date.now()}.zip`, file.buffer, 'application/zip', 'private, max-age=0');
  const nop = { tenTep: String(file.originalname || 'bai.zip').slice(0, 120), kichThuoc: file.buffer.length, soTep: tep.length, tep: tep.slice(0, 300), canhBao: kiem.canhBao, zipKey: stored.key, luc: new Date().toISOString() };
  await prisma.examAttempt.update({
    where: { id: a.id },
    data: { status: 'SUBMITTED', submittedAt: new Date(), timeSpentSeconds: thoiGianLamGiay(a, nopLuc), answers: { nop, ma } as object, maxScore: paper.thangDiem },
  });
  return { nop };
}

export async function tuChamPe(attemptId: number, userId: number, chon: unknown) {
  const a = await layLuotMoPhong(attemptId, userId);
  const paper = a.paper as unknown as PaperPe;
  if (paper.loai !== 'PE') throw new AppError('Lượt này là FE', 400);
  if (a.status === 'IN_PROGRESS') throw new AppError('Nộp bài trước rồi mới tự chấm', 409);
  const kq = diemTuCham(paper, chon);
  const fb = (a.feedback ?? {}) as Record<string, unknown>;
  await prisma.examAttempt.update({
    where: { id: a.id },
    data: {
      status: 'GRADED', score: kq.score, maxScore: paper.thangDiem, passed: kq.passed, gradingMode: 'SELF',
      feedback: { ...fb, tuCham: { ...kq, chon, luc: new Date().toISOString() } } as object,
    },
  });
  return kq;
}

/** Kết quả máy chấm Code Lab (chạy trong TRÌNH DUYỆT người học) — máy chủ kiểm hình dạng + tự tính điểm. */
export async function ghiChamTuDong(attemptId: number, userId: number, ketQuaRaw: unknown) {
  const a = await layLuotMoPhong(attemptId, userId);
  const paper = a.paper as unknown as PaperPe;
  if (paper.loai !== 'PE' || paper.nguon !== 'CODELAB' || !paper.exerciseId || !paper.coMayCham) throw new AppError('Đề này không có máy chấm tự động', 400);
  if (a.status === 'IN_PROGRESS') throw new AppError('Nộp bài trước rồi mới chấm', 409);
  const e = await prisma.codeExercise.findUnique({ where: { id: paper.exerciseId }, select: { id: true, testsJson: true } });
  if (!e) throw new AppError('Đề Code Lab không còn', 404);
  const day = testsDayDu(e.testsJson, e.id);
  const chuan = chuanHoaKetQuaClient(day, ketQuaRaw);
  if ('loi' in chuan) throw new AppError(chuan.loi, 400);
  const d = tinhDiem(day, chuan.ketQua);
  const score = Math.round((d.score / (d.maxScore || 1)) * paper.thangDiem * 100) / 100;
  const fb = (a.feedback ?? {}) as Record<string, unknown>;
  const chamTuDong = {
    score, maxScore: paper.thangDiem, dat: chuan.ketQua.filter((k) => k.dat).length, tong: chuan.ketQua.length,
    nhom: d.nhom, luc: new Date().toISOString(),
    nguon: 'browser',
  };
  // Chưa tự chấm ⇒ điểm của lượt = điểm máy chấm. Đã tự chấm ⇒ giữ điểm tự chấm (người học chọn).
  const coTuCham = !!fb.tuCham;
  await prisma.examAttempt.update({
    where: { id: a.id },
    data: {
      feedback: { ...fb, chamTuDong } as object,
      ...(coTuCham ? {} : { status: 'GRADED', score, maxScore: paper.thangDiem, passed: score >= paper.diemDat, gradingMode: 'AUTO' }),
    },
  });
  return chamTuDong;
}

async function aiConLuot(userId: number): Promise<number> {
  const tran = AI_LUOT_NGAY();
  if (!tran) return 0;
  const dauNgay = new Date(); dauNgay.setHours(0, 0, 0, 0);
  const rows = await prisma.examAttempt.findMany({
    where: { userId, mode: { in: MODES_MO_PHONG }, updatedAt: { gte: dauNgay } },
    select: { feedback: true }, take: 200,
  });
  const da = rows.filter((r) => {
    const t = (r.feedback as { aiNhanXet?: { luc?: string } } | null)?.aiNhanXet?.luc;
    return t && new Date(t) >= dauNgay;
  }).length;
  return Math.max(0, tran - da);
}

export async function aiNhanXetPe(attemptId: number, userId: number) {
  const a = await layLuotMoPhong(attemptId, userId);
  const paper = a.paper as unknown as PaperPe;
  if (paper.loai !== 'PE') throw new AppError('Lượt này là FE', 400);
  if (a.status === 'IN_PROGRESS') throw new AppError('Nộp bài trước rồi mới nhờ AI nhận xét', 409);
  const fb = (a.feedback ?? {}) as Record<string, unknown>;
  if (fb.aiNhanXet) throw new AppError('Lượt này đã có nhận xét AI (mỗi lượt một lần).', 409);
  if ((await aiConLuot(userId)) <= 0) throw new AppError(`Hết lượt AI nhận xét hôm nay (${AI_LUOT_NGAY()} lượt/ngày). Quay lại ngày mai nhé.`, 429);
  const ma = String((a.answers as { ma?: string } | null)?.ma ?? '');
  if (ma.trim().length < 40) throw new AppError('Không có mã nguồn để nhận xét (zip không có tệp .js/.jsx?).', 400);
  const r = await nhanXetTinhPe({
    userId, title: paper.title, thangDiem: paper.thangDiem, ma,
    cau: paper.cau.map((c) => ({ id: c.id, points: c.points, prompt: c.prompt, rubric: c.rubric })),
  });
  const aiNhanXet = { ...r, catMa: ma.length > NHAN_XET_TINH_TRAN_MA, luc: new Date().toISOString() };
  await prisma.examAttempt.update({ where: { id: a.id }, data: { feedback: { ...fb, aiNhanXet } as object } });
  return aiNhanXet;
}

/**
 * Môn chọn được ở sảnh PEA + EOS: mọi môn FPT có đề FE (câu MCQ) hoặc đề PE đã đăng, hoặc có PE Code Lab
 * (track `<mã>-practice`), cộng các môn có cấu hình riêng. Đếm để hiện trên thẻ chọn môn.
 */
export async function danhSachMon(): Promise<Array<{ courseCode: string; title: string; soDeFe: number; soCauFe: number; soDePe: number }>> {
  const de = await prisma.exam.findMany({
    where: { ...(await deHien()), course: { academyType: 'FPT', courseCode: { not: null } } },
    select: { kind: true, peType: true, code: true, course: { select: { courseCode: true, title: true } }, _count: { select: { questions: true } } },
  });
  const m = new Map<string, { courseCode: string; title: string; soDeFe: number; soCauFe: number; soDePe: number }>();
  const lay = (code: string, title: string) => {
    const k = code.toUpperCase();
    const a = m.get(k) ?? { courseCode: code, title, soDeFe: 0, soCauFe: 0, soDePe: 0 };
    m.set(k, a);
    return a;
  };
  for (const d of de) {
    if (!d.course?.courseCode) continue;
    const a = lay(d.course.courseCode, d.course.title);
    const { kind } = kieuDe(d, d.course.courseCode, d._count.questions);
    if (kind === 'FE' && d._count.questions > 0) { a.soDeFe += 1; a.soCauFe += d._count.questions; }
    if (kind === 'PE') a.soDePe += 1;
  }
  const peLab = await prisma.codeExercise.findMany({
    where: { kind: 'pe', status: 'PUBLISHED', track: { status: 'PUBLISHED', slug: { endsWith: '-practice' } } },
    select: { track: { select: { slug: true } } },
  });
  const maCo = new Map([...m.keys()].map((k) => [k.toLowerCase(), k]));
  for (const e of peLab) {
    const k = maCo.get(e.track.slug.replace(/-practice$/, ''));
    if (k) m.get(k)!.soDePe += 1;
  }
  for (const r of Object.values(MO_PHONG_MON)) {
    if (m.has(r.courseCode)) continue;
    const c = await prisma.course.findFirst({ where: { courseCode: r.courseCode, academyType: 'FPT' }, select: { title: true } });
    if (c) lay(r.courseCode, c.title);
  }
  return [...m.values()].filter((x) => x.soDeFe > 0 || x.soDePe > 0 || MO_PHONG_MON[x.courseCode])
    .sort((a, b) => a.courseCode.localeCompare(b.courseCode));
}
