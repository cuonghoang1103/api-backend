/**
 * Một lịch sử thi cho cả hai trang cũ (/exam và /exam/mo-phong) — EX-11, 22/12/2026.
 * Mới nhất trước; đề trộn hiện tên người đọc được, không phải mã `__MOCK_FE__`; lượt không có điểm luôn kèm lý do.
 */
import { prisma } from '../../config/database.js';
import { kieuDe } from './deAnh.js';
import { diemDatCuaLuot, hocKyDe, loaiDe, nhanDe, type LoaiDe } from './loaiDe.js';

export type CheDo = 'thi' | 'luyen' | 'cuongmini';
/** Vì sao lượt này chưa có điểm. */
export type LyDo = 'DANG_LAM' | 'HET_GIO' | 'CHUA_DAP_AN' | 'CHO_CHAM';

export interface LuotThi {
  id: number; examId: number | null; cheDo: CheDo; loai: LoaiDe; ma: string; tenMon: string; ky: string | null; nhan: string;
  luc: Date; soCau: number; daLam: number; diem: number | null; thang: number; diemDat: number; dat: boolean | null;
  giay: number; hetHan: Date | null; lyDo: LyDo | null;
  /** Đường mở tiếp / xem lại. */
  duong: string;
}

interface Hang {
  id: number; exam_id: number; status: string; mode: string; ai_assisted: boolean; started_at: Date; submitted_at: Date | null; expires_at: Date | null;
  time_spent_seconds: number; score: unknown; max_score: unknown; passed: boolean | null; p_loai: string | null; p_title: string | null; p_code: string | null;
  p_that: { id: number; code: string | null; title: string; nhan?: string } | null; p_cau: number | null; chua_dap: number | null; da_lam: number;
  kind: string; pe_type: string | null; code: string | null; title: string; total_points: unknown; so_cau: number; course_code: string | null; slug: string; ten_mon: string; academy_type: string | null;
}
const so = (v: unknown) => (v == null ? null : Number(v));

export async function lichSuThi(userId: number, take = 300): Promise<LuotThi[]> {
  // Đọc đúng mấy trường cần trong `paper` (hàng trăm KB mỗi lượt), không kéo cả cột về.
  const rows = await prisma.$queryRaw<Hang[]>`
    SELECT a.id, a.exam_id, a.status, a.mode, a.ai_assisted, a.started_at, a.submitted_at, a.expires_at, a.time_spent_seconds, a.score, a.max_score, a.passed,
      a.paper->>'loai' AS p_loai, a.paper->>'title' AS p_title, a.paper->>'code' AS p_code, a.paper->'deThat' AS p_that,
      CASE WHEN jsonb_typeof(a.paper->'cau') = 'array' THEN jsonb_array_length(a.paper->'cau') END AS p_cau,
      (a.feedback->>'chuaCoDapAn')::int AS chua_dap,
      CASE WHEN jsonb_typeof(a.answers) = 'object' THEN (SELECT count(*)::int FROM jsonb_each(a.answers) x WHERE jsonb_typeof(x.value) IN ('array','string') AND x.value NOT IN ('[]'::jsonb, '""'::jsonb)) ELSE 0 END AS da_lam,
      e.kind, e.pe_type, e.code, e.title, e.total_points,
      (SELECT count(*)::int FROM exam_questions q WHERE q.exam_id = e.id) AS so_cau,
      c.course_code, c.slug, c.title AS ten_mon, c.academy_type::text AS academy_type
    FROM exam_attempts a JOIN exams e ON e.id = a.exam_id JOIN courses c ON c.id = e.course_id
    WHERE a.user_id = ${userId}
    ORDER BY COALESCE(a.submitted_at, a.started_at) DESC, a.id DESC
    LIMIT ${take}`;
  return rows.map((r) => {
    const moPhong = r.mode !== 'STANDARD';
    const goc = { kind: r.kind, peType: r.pe_type, code: r.code, title: r.title };
    const that = r.p_that;
    const loai: LoaiDe = moPhong && r.p_loai !== 'PE' ? (that ? loaiDe({ kind: 'FE', code: that.code, title: that.title }) : 'FE') : loaiDe(goc);
    const nhan = !moPhong ? nhanDe(goc)
      : that ? that.nhan ?? nhanDe({ kind: 'FE', code: that.code, title: that.title })
        : r.p_loai === 'PE' ? (r.p_code ? nhanDe({ kind: 'PE', peType: 'CODE', code: r.p_code, title: r.p_title }) : r.p_title ?? '')
          : `Mixed paper, ${r.p_cau ?? 0} questions|||Đề trộn ${r.p_cau ?? 0} câu`;
    const nguonKy = that ?? (moPhong ? { code: r.p_code, title: r.p_title } : goc);
    const thang = so(r.max_score) ?? (moPhong ? 10 : Number(r.total_points) || 10);
    const diem = so(r.score);
    const dangLam = r.status === 'IN_PROGRESS';
    const hetGio = r.status === 'EXPIRED' || (dangLam && !!r.expires_at && r.expires_at.getTime() + 90_000 < Date.now());
    const lyDo: LyDo | null = hetGio && diem == null ? 'HET_GIO' : dangLam ? 'DANG_LAM' : diem != null ? null : r.chua_dap ? 'CHUA_DAP_AN' : 'CHO_CHAM';
    const kieu = kieuDe(goc, r.course_code, r.so_cau);
    // PE nộp .zip chưa chấm: mở lại phòng để tự chấm theo tiêu chí.
    const duong = dangLam || (moPhong && r.p_loai === 'PE' && diem == null) ? `/exam/phong/${r.id}` : `/exam/attempt/${r.id}`;
    return {
      id: r.id, examId: that?.id ?? (moPhong && !(r.p_loai === 'PE' && !String(r.code).startsWith('__')) ? null : r.exam_id),
      cheDo: r.ai_assisted ? 'cuongmini' : r.mode === 'MOCK_PRACTICE' ? 'luyen' : 'thi',
      loai, ma: r.academy_type === 'FPT' && r.course_code ? r.course_code : r.slug, tenMon: r.ten_mon, ky: hocKyDe(nguonKy)?.ky ?? null, nhan,
      luc: r.submitted_at ?? r.started_at, soCau: r.p_cau ?? r.so_cau, daLam: kieu.kind === 'FE' || (moPhong && r.p_loai !== 'PE') ? r.da_lam : 0,
      diem, thang, diemDat: diemDatCuaLuot(thang, diem, r.passed), dat: r.passed, giay: r.time_spent_seconds, hetHan: r.expires_at, lyDo, duong,
    };
  });
}
