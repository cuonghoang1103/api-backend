/**
 * IELTS — phục vụ nội dung cho app (iOS/iPad) và giữ tiến độ theo NGƯỜI.
 * ─────────────────────────────────────────────────────────────────────────
 * Nội dung nằm trong `ielts_content` dạng JSON, do `scripts/ielts-seed.mjs`
 * nạp từ `content/ielts/noi-dung.json` — bản sao do máy dựng lại từ tệp TS
 * của web, có chốt chống trôi ở `nguon.test.ts`.
 *
 * Backend KHÔNG đọc vào trong payload. Nó chỉ trả nguyên khối. Mọi hiểu biết
 * về hình dạng nội dung nằm ở hai đầu: tệp TS của web và mô hình Swift của
 * app. Thêm một bản hiểu thứ ba ở giữa là thêm một chỗ để lệch.
 */
import { prisma } from '../../config/database.js';
import { BadRequestError, NotFoundError } from '../../middleware/errorHandler.js';
import { layChuoiChung } from '../ctlanguage/chuoiChung.js';
import { day as daySoTu } from '../ctlanguage/soTuDongBo.js';
import { logger } from '../../utils/logger.js';
import { tinhChuoi } from '../ctlanguage/chuoiChungThuan.js';

export const CAC_CHANG = ['stage1', 'stage2', 'stage3', 'stage4'] as const;
export const PHAN_CUA_CHANG = [
  'meta', 'units', 'vocab', 'readings', 'listenings',
  'writings', 'speakings', 'exercises', 'questionTypes',
] as const;
export const PHAN_DUNG_CHUNG = ['roadmap', 'life', 'exam', 'typing'] as const;

/**
 * Khoá IELTS 15 ngày trên web (/language/en/ielts, 26/09/2026) — nội dung
 * tĩnh trong frontend, chỉ TIẾN ĐỘ đi qua đây để laptop và iPad thấy cùng một
 * chỗ đang học. Không phải một "chặng" nên đứng ngoài CAC_CHANG.
 *   bai     — muc = id bài, xong = đã học xong
 *   baitap  — muc = id bài tập, diem = % đúng lần làm gần nhất
 *   kehoach — muc = 'ke-hoach', ghiChu = JSON kế hoạch học (ngày bắt đầu, lịch…)
 */
export const SACH = 'sach1';
/**
 * Mọi khoá kiểu sách dùng chung bảng tiến độ này: IELTS Tập 1 (sach1), IELTS Tập 2 (sach2, 12/11/2026 —
 * khoá riêng `/language/en/ielts/tap-2`, id `t2dN-…`), IELTS Tập 3 (sach3, 18/11/2026 — `/ielts/tap-3`, id `t3dN-…`), IELTS Tập 4 (sach4, `/ielts/tap-4`, id `t4dN-…`), IELTS Tập 5 (sach5, 24/11/2026, `/ielts/tap-5`, id `t5dN-…`), tiếng Nhật Dekiru (dekiru1), JP (jp1), CH (ch1).
 * 1000 câu nền — dịch 2 chiều (caunen1, 28/11/2026, `/language/en/cau-nen`): bai cnN / cnN-<bước>, baitap cnN-kiem, kehoach the-N (thẻ ôn lặp nén).
 * Luyện câu Dekiru Bài 1–10 (dekirucau1, 29/11/2026 — app iOS đồng bộ tiến độ câu nền tiếng Nhật; CÙNG khuôn caunen1 với
 * N = số bài: bai cnN / cnN-<bước>, baitap cnN-kiem, kehoach the-N). Hợp đồng: docs/ctl-parity.md.
 * Tiếng Anh từ số 0 — Nền tảng A0 (nentang1, 01/12/2026, `/language/en/nen-tang`): bai/baitap `a0dN-…` như các khoá sách khác.
 * Bắc cầu nghe–nói A1 → A2 (baccau1, 29/12/2026, `/language/en/bac-cau`): bai/baitap `bcdN-…` như các khoá sách khác.
 * Quay vlog và dạy khoá bằng tiếng Anh (vlog1, 29/12/2026, `/language/en/vlog`): bai/baitap `vldN-…`.
 * Ra lệnh cho trợ lý và họp bằng tiếng Anh (lenhhop1, 29/12/2026, `/language/en/lenh-hop`): bai/baitap `lhdN-…`.
 * Cột `stage` là VARCHAR(12) ⇒ thêm khoá mới chỉ cần thêm chuỗi ở đây, không migration.
 */
export const CAC_SACH = [SACH, 'sach2', 'sach3', 'sach4', 'sach5', 'giaotiep1', 'nentang1', 'baccau1', 'vlog1', 'lenhhop1', 'caunen1', 'dekirucau1', 'dekiru1', 'jp1', 'ch1'] as const;
/** Khoá câu nền (thẻ ôn lặp nén trong `kehoach the-N`). */
const CAU_NEN_STAGES = new Set<string>(['caunen1', 'dekirucau1']);
const laMaSach = (v: string): boolean => (CAC_SACH as readonly string[]).includes(v);
export const PHAN_SACH = ['bai', 'baitap', 'kehoach'] as const;

type Chang = (typeof CAC_CHANG)[number];

function chuanChang(v: string): Chang {
  // Chấp cả `1` và `stage1` — app gõ số thì gọn hơn, mà một đường dẫn lạ
  // trả 500 thì khó lần hơn hẳn một câu 400 nói rõ.
  const s = /^[1-4]$/.test(v) ? `stage${v}` : v;
  if (!(CAC_CHANG as readonly string[]).includes(s)) {
    throw new BadRequestError(`Chặng không hợp lệ: ${v} (dùng stage1…stage4)`);
  }
  return s as Chang;
}

/**
 * Màn đầu tiên: lộ trình 4 chặng + mục lục có SỐ MỤC của từng phần.
 *
 * Lấy `soMuc` từ cột riêng chứ không đọc payload rồi đếm: mục lục nhẹ vài KB,
 * còn tải cả 1,2 MB về chỉ để biết "chặng 1 có 5 bài đọc" thì người dùng chờ
 * mấy giây trên 4G để nhìn một con số.
 */
export async function loTrinh(userId: number) {
  const [roadmap, mucLuc, tienDo] = await Promise.all([
    prisma.ieltsContent.findUnique({
      where: { uk_ielts_stage_kind: { stage: 'shared', kind: 'roadmap' } },
      select: { payload: true },
    }),
    prisma.ieltsContent.findMany({
      select: { stage: true, kind: true, soMuc: true },
      orderBy: [{ stage: 'asc' }, { kind: 'asc' }],
    }),
    prisma.ieltsProgress.groupBy({
      by: ['stage', 'kind'],
      where: { userId, xong: true },
      _count: { _all: true },
    }),
  ]);

  const daXong = new Map(tienDo.map((t) => [`${t.stage}/${t.kind}`, t._count._all]));
  const meta = new Map(
    mucLuc.filter((m) => m.kind === 'meta').map((m) => [m.stage, m]),
  );

  const chang = CAC_CHANG.map((id) => {
    const phan = mucLuc
      .filter((m) => m.stage === id && m.kind !== 'meta')
      .map((m) => ({
        kind: m.kind,
        soMuc: m.soMuc,
        daXong: daXong.get(`${id}/${m.kind}`) ?? 0,
      }));
    const tongMuc = phan.reduce((s, p) => s + p.soMuc, 0);
    const tongXong = phan.reduce((s, p) => s + p.daXong, 0);
    return {
      id,
      coNoiDung: meta.has(id),
      phan,
      tongMuc,
      tongXong,
      tiLe: tongMuc > 0 ? Math.round((tongXong / tongMuc) * 100) : 0,
    };
  });

  return {
    roadmap: roadmap?.payload ?? null,
    chang,
    // `false` nghĩa là CHƯA SEED, không phải "khoá này không có nội dung".
    // Hai cái đó phải phân biệt được: một cái là lỗi vận hành, một cái là
    // trạng thái bình thường, và app phải nói khác nhau.
    daSeed: mucLuc.length > 0,
  };
}

/** Một phần của một chặng — `readings`, `vocab`… */
export async function phanCuaChang(stage: string, kind: string) {
  const s = chuanChang(stage);
  if (!(PHAN_CUA_CHANG as readonly string[]).includes(kind)) {
    throw new BadRequestError(`Phần không hợp lệ: ${kind}`);
  }
  const row = await prisma.ieltsContent.findUnique({
    where: { uk_ielts_stage_kind: { stage: s, kind } },
    select: { payload: true, soMuc: true, updatedAt: true },
  });
  if (!row) throw new NotFoundError(`Chưa có nội dung cho ${s}/${kind}`);
  return { stage: s, kind, soMuc: row.soMuc, capNhatLuc: row.updatedAt, payload: row.payload };
}

/** Phần dùng chung cả khoá — `roadmap`, `life`, `exam`, `typing`. */
export async function phanDungChung(kind: string) {
  if (!(PHAN_DUNG_CHUNG as readonly string[]).includes(kind)) {
    throw new BadRequestError(`Phần không hợp lệ: ${kind}`);
  }
  const row = await prisma.ieltsContent.findUnique({
    where: { uk_ielts_stage_kind: { stage: 'shared', kind } },
    select: { payload: true, soMuc: true, updatedAt: true },
  });
  if (!row) throw new NotFoundError(`Chưa có nội dung cho ${kind}`);
  return { kind, soMuc: row.soMuc, capNhatLuc: row.updatedAt, payload: row.payload };
}

// ─── Tiến độ ──────────────────────────────────────────────────────────────

export async function layTienDo(userId: number, stage?: string) {
  // Buổi luyện cùng CuongMini (kind 'cuongmini', ghiChu to) có đường riêng — `troChuyen/phien.service.ts`.
  const where = { ...(stage ? { userId, stage: laMaSach(stage) ? stage : chuanChang(stage) } : { userId }), kind: { not: 'cuongmini' } };
  const ds = await prisma.ieltsProgress.findMany({
    where,
    // ghiChu chỉ cần cho kế hoạch học của khoá sách — các chặng cũ không dùng.
    select: { stage: true, kind: true, muc: true, xong: true, diem: true, updatedAt: true, ...(stage && laMaSach(stage) ? { ghiChu: true } : {}) },
    orderBy: { updatedAt: 'desc' },
    take: 5000,
  });
  return { items: ds };
}

/**
 * Ghi tiến độ một mục. Gửi cả cụm cũng được — app tích 20 từ vựng một lượt
 * thì 20 lời gọi HTTP trên 4G là 20 lần chờ.
 */
export async function ghiTienDo(
  userId: number,
  ds: { stage: string; kind: string; muc: string; xong?: boolean; diem?: number | null; ghiChu?: string | null }[],
) {
  if (!Array.isArray(ds) || ds.length === 0) throw new BadRequestError('Thiếu danh sách mục');
  if (ds.length > 200) throw new BadRequestError('Tối đa 200 mục mỗi lượt');

  let ghi = 0;
  for (const m of ds) {
    const laSach = laMaSach(String(m.stage));
    const stage: string = laSach ? String(m.stage) : chuanChang(String(m.stage));
    const kind = String(m.kind);
    const muc = String(m.muc).slice(0, 120);
    if (!muc) continue;
    const hopLe: readonly string[] = laSach ? PHAN_SACH : [...PHAN_CUA_CHANG, ...PHAN_DUNG_CHUNG];
    if (!hopLe.includes(kind)) {
      throw new BadRequestError(`Phần không hợp lệ: ${kind}`);
    }
    const xong = m.xong !== false;
    const diem = m.diem == null ? null : Math.max(0, Math.min(100, Math.round(Number(m.diem))));
    // Thẻ ôn câu nền nén một đơn vị/dòng: tiếng Nhật tới ~80 câu/bài × ~34 ký tự ⇒ cần hơn 2.000 (cắt cụt = hỏng thẻ cuối).
    const tranGhiChu = kind === 'kehoach' && CAU_NEN_STAGES.has(stage) ? 6000 : 2000;
    const ghiChu = m.ghiChu == null ? null : String(m.ghiChu).slice(0, tranGhiChu);
    await prisma.ieltsProgress.upsert({
      where: { uk_ielts_tien_do: { userId, stage, kind, muc } },
      create: { userId, stage, kind, muc, xong, diem, ghiChu },
      update: { xong, diem, ghiChu },
    });
    ghi += 1;
    // Học bài / làm bài tập = một ngày có học (chuỗi ngày + màn chào). Lưu kế hoạch thì không tính.
    if (laSach && (kind === 'bai' || kind === 'baitap')) await ghiNgayHoc(userId, stage);
  }
  return { ghi };
}

/* ── Chuỗi ngày học (05/10/2026) ───────────────────────────────────────── */
const ngayVN = (d = new Date()) => new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
const luiNgay = (day: string, n: number) => { const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };

export async function ghiNgayHoc(userId: number, stage: string) {
  if (!laMaSach(stage)) throw new BadRequestError(`Khoá không hợp lệ: ${stage}`);
  const day = ngayVN();
  const r = await prisma.hocNgay.upsert({
    where: { uk_hoc_ngay: { userId, stage, day } },
    create: { userId, stage, day },
    update: { soViec: { increment: 1 } },
    select: { soViec: true },
  });
  // Lần ĐẦU trong ngày của khoá này ⇒ ghi thêm bản ghi `ngay` vào sổ tay đồng bộ (29/11/2026): bản app iOS đang có
  // (chỉ đếm ngày của sổ tay) thấy ngay ngày học trên web mà không cần phát hành app. Hỏng thì bỏ qua — chuỗi chung
  // (`/ctlanguage/chuoi`) đã đọc `hoc_ngay` rồi.
  if (r.soViec === 1) {
    await daySoTu(userId, [{ loai: 'ngay', khoa: day, capNhat: new Date().toISOString() }])
      .catch((e) => logger.warn('[ielts] ghi ngày học vào sổ tay lỗi — bỏ qua', { error: (e as Error)?.message }));
  }
  return { day };
}

/**
 * Chuỗi ngày học — từ 29/11/2026 cấp đầu là CHUỖI CHUNG mọi nguồn (web · desktop · iOS: sách học, câu nền, sổ tay app,
 * thẻ ôn, thi…, xem `ctlanguage/chuoiChungThuan.ts`), để đổi thiết bị không thấy chuỗi đứt. Chuỗi riêng của khoá vẫn
 * có trong `khoa` (cùng khuôn). Bản desktop cũ đọc cấp đầu ⇒ tự có chuỗi chung, không cần phát hành lại.
 */
export async function layChuoi(userId: number, stage: string) {
  if (!laMaSach(stage)) throw new BadRequestError(`Khoá không hợp lệ: ${stage}`);
  const homNay = ngayVN();
  const [chung, ds] = await Promise.all([
    layChuoiChung(userId),
    prisma.hocNgay.findMany({ where: { userId, stage, day: { gte: luiNgay(homNay, 400) } }, select: { day: true, soViec: true } }),
  ]);
  const rieng = tinhChuoi(ds.map((d) => ({ day: d.day, nguon: 'khoa' as const, viec: d.soViec })), homNay);
  return {
    ...chung,
    khoa: { stage, chuoi: rieng.chuoi, kyLuc: rieng.kyLuc, tongNgay: rieng.tongNgay, daHocHomNay: rieng.daHocHomNay },
  };
}

export async function xoaTienDo(userId: number, stage: string, kind: string, muc: string) {
  const s = laMaSach(stage) ? stage : chuanChang(stage);
  const { count } = await prisma.ieltsProgress.deleteMany({
    where: { userId, stage: s, kind, muc },
  });
  return { xoa: count };
}
