/**
 * Code Lab — lượt NỘP + bộ kiểm đủ + demo đề lớn (đợt Academy 28/10/2026).
 *
 * Máy chấm chạy trong TRÌNH DUYỆT; máy chủ chỉ: (1) đưa bộ kiểm đủ lúc Nộp, (2) nhận kết quả,
 * kiểm hình dạng, tính điểm, lưu `code_submissions`, (3) đánh dấu SOLVED khi đạt 100% (mutation: đạt ngưỡng diệt).
 * Loại tĩnh (choice/order/table) thì máy chủ CHẤM LẠI từ câu trả lời — không tin client.
 * Ghi chú toàn vẹn + lý do: xem đầu tệp codeLab.cham.ts.
 */
import { Prisma } from '@prisma/client';
import { prisma } from '../config/database.js';
import { BadRequestError, NotFoundError } from '../middleware/errorHandler.js';
import {
  STATIC_GRADE_KINDS,
  BROWSER_GRADE_KINDS,
  MODE_DOI_CHIEU,
  coMayChamTrinhDuyet,
  chamTinh,
  chapNhan,
  chuanHoaKetQuaClient,
  gradeKindOf,
  testsDayDu,
  tinhDiem,
  type KetQuaKiem,
} from './codeLab.cham.js';
import { normalizeCodeBlocks, upsertProgress } from './codeLab.service.js';
import { chamJavaMayNha, chamJavaVaoRa, coDaNgon, laJavaVaoRa, tinhLuotNgay } from './codeLab.mayChu.js';

const DE_SELECT = {
  id: true,
  status: true,
  testsJson: true,
  gradeKind: true,
  language: true,
  starterCodeJson: true, // máy chấm Java lấy lớp kiểm (cham/) từ bản của đề
  track: { select: { status: true } },
} satisfies Prisma.CodeExerciseSelect;

async function layDe(id: number, admin = false) {
  const ex = await prisma.codeExercise.findUnique({ where: { id }, select: DE_SELECT });
  if (!ex) throw new NotFoundError('Exercise not found.');
  if (!admin && (ex.status !== 'PUBLISHED' || ex.track?.status !== 'PUBLISHED')) throw new NotFoundError('Exercise not found.');
  return ex;
}

/** Bộ kiểm đủ (cả kiểm ẩn) cho lúc Nộp. */
export async function getTestsForSubmit(id: number, opts: { admin?: boolean } = {}) {
  const ex = await layDe(id, opts.admin);
  const tests = testsDayDu(ex.testsJson, ex.id);
  if (!tests) throw new NotFoundError('Bài này chưa có bộ kiểm.');
  return { id: ex.id, gradeKind: gradeKindOf(ex.testsJson, ex.gradeKind), testsJson: tests };
}

/** Trang demo của đề lớn (HTML tự chứa — chạy trong iframe sandbox ở trình duyệt). */
export async function getDemo(id: number, opts: { admin?: boolean } = {}) {
  const ex = await prisma.codeExercise.findUnique({
    where: { id },
    select: { id: true, status: true, demoHtml: true, track: { select: { status: true } } },
  });
  if (!ex || (!opts.admin && (ex.status !== 'PUBLISHED' || ex.track?.status !== 'PUBLISHED'))) throw new NotFoundError('Exercise not found.');
  if (!ex.demoHtml?.trim()) throw new NotFoundError('Bài này không có demo.');
  return { id: ex.id, html: ex.demoHtml };
}

export interface SubmissionInput {
  /** Bài làm (loại code): [{ name, language, code }]. */
  code?: unknown;
  /** Loại code: kết quả trình duyệt [{ dat, thay?, ms? }] theo thứ tự kiểm. */
  results?: unknown;
  /** Loại tĩnh: câu trả lời — máy chủ tự chấm. */
  answers?: unknown;
  /** Tổng thời gian chấm (ms) đo ở trình duyệt. */
  ms?: unknown;
  /**
   * Đề đa ngôn ngữ (07/12/2026): ngôn ngữ người học đã chọn. 'python' ⇒ trình duyệt chấm bằng Pyodide (như JS), lưu
   * grade_kind 'python'. 'java' KHÔNG đi đường này (trình duyệt không chấm được) — dùng POST /cham-may-chu.
   */
  ngon?: unknown;
}

const TRAN_CODE_BYTES = 400_000;

export async function createSubmission(userId: number, exerciseId: number, input: SubmissionInput) {
  const ex = await layDe(exerciseId);
  let kind = gradeKindOf(ex.testsJson, ex.gradeKind);
  if (!kind || !BROWSER_GRADE_KINDS.has(kind)) {
    throw new BadRequestError('Bài này chưa có máy chấm trên web — chấm máy chủ (Java/SQL/Bash) sắp có.');
  }
  if (input.ngon != null && input.ngon !== 'javascript' && input.ngon !== kind) {
    if (input.ngon === 'java') throw new BadRequestError('Bài Java chấm bằng máy chấm máy chủ — bấm Nộp lại trên trang bài.');
    if (input.ngon !== 'python' || !coDaNgon(ex.testsJson, 'python')) throw new BadRequestError('Bài này không chấm được bằng ngôn ngữ đó.');
    kind = 'python';
  }

  let ketQua: KetQuaKiem[];
  let code: Prisma.InputJsonValue | typeof Prisma.DbNull = Prisma.DbNull;
  if (STATIC_GRADE_KINDS.has(kind)) {
    if (input.answers == null || typeof input.answers !== 'object') throw new BadRequestError('Thiếu câu trả lời.');
    const raw = JSON.stringify(input.answers);
    if (raw.length > TRAN_CODE_BYTES) throw new BadRequestError('Câu trả lời quá lớn.');
    ketQua = chamTinh(ex.testsJson, input.answers);
    if (!ketQua.length) throw new BadRequestError('Đề này không có bộ kiểm.');
    code = input.answers as Prisma.InputJsonValue;
  } else {
    const r = chuanHoaKetQuaClient(ex.testsJson, input.results);
    if ('loi' in r) throw new BadRequestError(r.loi);
    ketQua = r.ketQua;
    const blocks = normalizeCodeBlocks(input.code, ex.language);
    if (JSON.stringify(blocks).length > TRAN_CODE_BYTES) throw new BadRequestError('Bài làm quá lớn (tối đa ~400 KB).');
    code = blocks as unknown as Prisma.InputJsonValue;
  }

  const savedCode = STATIC_GRADE_KINDS.has(kind) ? undefined : input.code;
  return ghiLuot(userId, ex, kind, ketQua, code, savedCode, input.ms);
}

/**
 * Chấm Java bằng máy chấm máy nhà (07/12/2026). `cheDo: 'chay'` ⇒ chỉ kiểm mẫu, KHÔNG lưu. `'nop'` ⇒ mọi kiểm, LƯU lượt nộp
 * (grade_kind 'java') — kết quả do máy chấm ký HMAC trả về, không phải trình duyệt báo.
 */
export async function chamMayChu(userId: number, exerciseId: number, input: { code?: unknown; cheDo?: unknown; ngon?: unknown }) {
  if (input.ngon !== 'java') throw new BadRequestError('Máy chấm máy chủ hiện chỉ chấm Java.');
  const cheDo = input.cheDo === 'nop' ? 'nop' : 'chay';
  const ex = await layDe(exerciseId);
  const blocks = normalizeCodeBlocks(input.code, 'java');
  if (JSON.stringify(blocks).length > TRAN_CODE_BYTES) throw new BadRequestError('Bài làm quá lớn (tối đa ~400 KB).');
  tinhLuotNgay(userId);
  const vaoRa = laJavaVaoRa(ex.testsJson);
  const r = vaoRa ? await chamJavaVaoRa(ex.testsJson, ex.starterCodeJson, blocks, cheDo) : await chamJavaMayNha(ex.testsJson, blocks, cheDo);
  const tinh = r.ketQua;
  const diemChay = tinhDiem(ex.testsJson, tinh);
  if (cheDo === 'chay') {
    return { cheDo, bienDich: r.bienDich, ketQua: tinh, diem: diemChay, ms: r.ms, luu: null };
  }
  // so chữ in ra: lưu gọn, chữ mẫu đã có trong đề
  const deLuu = vaoRa ? tinh.map(({ mong: _mong, thay, ...k }) => ({ ...k, ...(thay ? { thay: thay.slice(0, 1000) } : {}) })) : tinh;
  const luu = await ghiLuot(userId, ex, 'java', deLuu, blocks as unknown as Prisma.InputJsonValue, input.code, r.ms);
  return { cheDo, bienDich: r.bienDich, ketQua: tinh, diem: luu.diem, ms: r.ms, luu };
}

type DeNop = Awaited<ReturnType<typeof layDe>>;

/** Lưu một lượt Nộp + cập nhật tiến độ (đạt ⇒ SOLVED, không hạ bài đã giải). */
async function ghiLuot(
  userId: number,
  ex: DeNop,
  kind: string,
  ketQua: KetQuaKiem[],
  code: Prisma.InputJsonValue | typeof Prisma.DbNull,
  savedCode: unknown,
  msVao: unknown,
) {
  const exerciseId = ex.id;
  const passed = ketQua.filter((k) => k.dat).length;
  const total = ketQua.length;
  const diem = tinhDiem(ex.testsJson, ketQua);
  // đạt 100% kiểm — riêng 'mutation': bộ test xanh + diệt ≥ ngưỡng đột biến của đề (chapNhan)
  const accepted = total > 0 && chapNhan(ex.testsJson, ketQua);
  const ms = typeof msVao === 'number' && Number.isFinite(msVao) ? Math.max(0, Math.min(3_600_000, Math.round(msVao))) : null;

  const sub = await prisma.codeSubmission.create({
    data: {
      userId,
      exerciseId,
      mode: 'submit',
      gradeKind: kind,
      code,
      results: ketQua as unknown as Prisma.InputJsonValue,
      passed,
      total,
      score: diem.score,
      maxScore: diem.maxScore,
      accepted,
      ms,
    },
  });

  // Tiến độ: đạt 100% ⇒ SOLVED (+ lưu bài làm). Chưa đạt ⇒ IN_PROGRESS, KHÔNG hạ bài đã giải.
  const prev = await prisma.codeProgress.findUnique({
    where: { uk_code_progress_user_exercise: { userId, exerciseId } },
    select: { status: true },
  });
  const progress = await upsertProgress(
    userId,
    exerciseId,
    { status: accepted ? 'SOLVED' : prev?.status === 'SOLVED' ? 'SOLVED' : 'IN_PROGRESS', ...(savedCode !== undefined ? { savedCode } : {}) },
    { quaMayCham: true },
  );

  return {
    submission: hienLuot(sub),
    diem,
    // loại tĩnh: kết quả chấm của MÁY CHỦ (đúng/sai từng câu) để trình duyệt hiện
    ketQua,
    status: progress.status,
  };
}

type SubRow = Prisma.CodeSubmissionGetPayload<object>;
function hienLuot(s: SubRow) {
  return {
    id: s.id,
    mode: s.mode,
    gradeKind: s.gradeKind,
    passed: s.passed,
    total: s.total,
    score: s.score,
    maxScore: s.maxScore,
    accepted: s.accepted,
    ms: s.ms,
    createdAt: s.createdAt,
    results: s.results,
    code: s.code,
  };
}

/** Lịch sử nộp của CHÍNH người dùng cho một bài (mới nhất trước). */
export async function listMySubmissions(userId: number, exerciseId: number, limit = 30) {
  const rows = await prisma.codeSubmission.findMany({
    where: { userId, exerciseId, mode: { not: MODE_DOI_CHIEU } },
    orderBy: { createdAt: 'desc' },
    take: Math.min(100, Math.max(1, limit)),
  });
  return rows.map(hienLuot);
}

/**
 * "Đã đối chiếu kết quả" (30/12/2026) cho bài KHÔNG có máy chấm: kết quả console người học dán vào khớp kết quả mẫu. Trình duyệt tự
 * so nên con số này chỉ là ghi chú cho chính họ: mỗi bài một dòng, `accepted` luôn false, không đụng `code_progress`.
 */
export async function ghiDoiChieu(userId: number, exerciseId: number, input: { dat?: unknown; tong?: unknown }) {
  const ex = await layDe(exerciseId);
  if (coMayChamTrinhDuyet(ex.testsJson, ex.gradeKind)) throw new BadRequestError('Bài này có máy chấm, hãy bấm Nộp để chấm.');
  const dat = Number(input.dat); const tong = Number(input.tong);
  if (!Number.isInteger(dat) || !Number.isInteger(tong) || tong < 1 || tong > 100 || dat < 0 || dat > tong) throw new BadRequestError('Số ví dụ đã khớp không hợp lệ.');
  const o = { passed: dat, total: tong, accepted: false, gradeKind: MODE_DOI_CHIEU, createdAt: new Date() };
  const cu = await prisma.codeSubmission.findFirst({ where: { userId, exerciseId, mode: MODE_DOI_CHIEU }, select: { id: true } });
  const s = cu ? await prisma.codeSubmission.update({ where: { id: cu.id }, data: o }) : await prisma.codeSubmission.create({ data: { ...o, userId, exerciseId, mode: MODE_DOI_CHIEU } });
  return { dat: s.passed, tong: s.total, luc: s.createdAt };
}
export async function layDoiChieu(userId: number, exerciseId: number) {
  const s = await prisma.codeSubmission.findFirst({ where: { userId, exerciseId, mode: MODE_DOI_CHIEU }, orderBy: { createdAt: 'desc' } });
  return s ? { dat: s.passed, tong: s.total, luc: s.createdAt } : null;
}

/** Tóm tắt tiến độ theo track cho trang chủ Code Lab: { trackId: { solved, inProgress } }. */
export async function getMyTrackSummary(userId: number) {
  const rows = await prisma.$queryRaw<Array<{ track_id: number; solved: bigint; dang: bigint }>>(Prisma.sql`
    SELECT e.track_id,
           COUNT(*) FILTER (WHERE p.status = 'SOLVED')::bigint AS solved,
           COUNT(*) FILTER (WHERE p.status = 'IN_PROGRESS')::bigint AS dang
    FROM code_progress p JOIN code_exercises e ON e.id = p.exercise_id
    WHERE p.user_id = ${userId}
    GROUP BY e.track_id
  `);
  const out: Record<number, { solved: number; inProgress: number }> = {};
  for (const r of rows) out[r.track_id] = { solved: Number(r.solved), inProgress: Number(r.dang) };
  return out;
}
