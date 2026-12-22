/**
 * Dữ liệu THẬT cho trang chủ v2 (CT Design v1, giai đoạn 7).
 *
 * Mọi con số đếm từ API công khai có sẵn — KHÔNG gõ số vào JSX (luật 4 ở đầu `RiveLanding.tsx`):
 *   • khoá / bài / giờ video / số kỳ, khoá tiêu biểu  ← GET /courses/chuong-trinh   (cùng nguồn với hero /courses)
 *   • số lộ trình / số bước, lộ trình tiêu biểu         ← GET /roadmaps                (cùng nguồn với /roadmap)
 *   • bài tập Code Lab (đã xuất bản)                    ← GET /code-lab/stats          (cùng nguồn với /code-lab)
 *   • câu hỏi đề thi / câu phỏng vấn / từ vựng / chữ Hán ← GET /about/stats            (cùng nguồn với /about)
 *   • số học kỳ Academy                                 ← GET /academy/semesters
 * Phần nào không lấy được ⇒ `null` ⇒ giao diện BỎ ô đó (không bao giờ thay bằng 0).
 *
 * Tệp này dùng được ở cả máy chủ (page.tsx gọi `layDuLieuTrangChu`) lẫn trình duyệt (gọi lại phần còn thiếu).
 */
import type { ChuongTrinhDaoTao, MonChuongTrinh } from '@/types';

export interface KyTomTat {
  so: number;
  ten: string;
  tenEn: string;
  /** Tên khoá (có thể dạng "EN|||VI"). */
  mon: string[];
}

export interface LoTrinhTomTat {
  slug: string;
  title: string;
  icon: string | null;
}

export interface DuLieuTrangChu {
  chuongTrinh: {
    tong: { khoa: number; bai: number; gio: number };
    soKy: number;
    kyDau: KyTomTat[];
    noiBat: MonChuongTrinh[];
  } | null;
  loTrinh: { so: number; soBuoc: number; noiBat: LoTrinhTomTat[] } | null;
  thongKe: {
    baiTapCodeLab: number | null;
    /** Trong đó có máy chấm — cùng một phản hồi với `baiTapCodeLab`. */
    codeLabCoMayCham: number | null;
    cauHoiThi: number | null;
    cauPhongVan: number | null;
    tuVung: number | null;
    chuHan: number | null;
  } | null;
  soKyAcademy: number | null;
}

export const DU_LIEU_RONG: DuLieuTrangChu = { chuongTrinh: null, loTrinh: null, thongKe: null, soKyAcademy: null };

/** Khoá tiêu biểu: một khoá cho mỗi mảng (backend · frontend · CSDL · đưa lên mạng). Thiếu khoá nào thì lấp bằng khoá nhiều giờ video nhất. */
const KHOA_TIEU_BIEU = ['nodejs', 'nextjs', 'postgresql', 'docker'];
/** Lộ trình hiện làm lối tắt (theo slug — tên/biểu tượng/đường dẫn vẫn đọc từ API). */
const LO_TRINH_TIEU_BIEU = ['frontend', 'backend', 'fullstack', 'devops', 'ai-engineer', 'data-analyst'];

const so = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

export function tomTatChuongTrinh(d: ChuongTrinhDaoTao | null | undefined): DuLieuTrangChu['chuongTrinh'] {
  if (!d?.nam?.length || !d.tong) return null;
  const cacKy = d.nam.flatMap((n) => n.ky);
  const hocDuoc = [...cacKy.flatMap((k) => k.mon), ...(d.chuaXep ?? [])].filter((m) => !m.sapRaMat);
  const theoSlug = new Map(hocDuoc.map((m) => [m.slug, m]));
  const noiBat = KHOA_TIEU_BIEU.map((s) => theoSlug.get(s)).filter((m): m is MonChuongTrinh => Boolean(m));
  if (noiBat.length < 4) {
    const conLai = hocDuoc
      .filter((m) => !m.dangSoan && !noiBat.includes(m))
      .sort((a, b) => b.totalDurationSeconds - a.totalDurationSeconds);
    noiBat.push(...conLai.slice(0, 4 - noiBat.length));
  }
  return {
    tong: { khoa: d.tong.khoa, bai: d.tong.bai, gio: d.tong.gio },
    soKy: cacKy.length,
    kyDau: cacKy.slice(0, 4).map((k) => ({ so: k.so, ten: k.ten, tenEn: k.tenEn, mon: k.mon.map((m) => m.title) })),
    noiBat,
  };
}

export function tomTatLoTrinh(d: { role?: unknown[]; skill?: unknown[] } | null | undefined): DuLieuTrangChu['loTrinh'] {
  const role = (d?.role ?? []) as Array<LoTrinhTomTat & { nodeCount: number }>;
  const skill = (d?.skill ?? []) as Array<LoTrinhTomTat & { nodeCount: number }>;
  const tatCa = [...role, ...skill];
  if (!tatCa.length) return null;
  const theoSlug = new Map(tatCa.map((r) => [r.slug, r]));
  let noiBat = LO_TRINH_TIEU_BIEU.map((s) => theoSlug.get(s)).filter(Boolean) as LoTrinhTomTat[];
  if (noiBat.length < 4) noiBat = role.slice(0, 6);
  return {
    so: tatCa.length,
    soBuoc: tatCa.reduce((t, r) => t + (r.nodeCount || 0), 0),
    noiBat: noiBat.map((r) => ({ slug: r.slug, title: r.title, icon: r.icon ?? null })),
  };
}

export function tomTatThongKe(codeLab: unknown, about: unknown): DuLieuTrangChu['thongKe'] {
  const c = (codeLab ?? {}) as Record<string, unknown>;
  const a = (about ?? {}) as Record<string, unknown>;
  const kq = {
    baiTapCodeLab: so(c.exercises),
    codeLabCoMayCham: so(c.graded),
    cauHoiThi: so(a.examQuestions),
    cauPhongVan: so(a.interviewQuestions),
    tuVung: so(a.vocabWords),
    chuHan: so(a.hanziChars),
  };
  return Object.values(kq).some((v) => v != null) ? kq : null;
}

export function demKyAcademy(d: unknown): number | null {
  return Array.isArray(d) && d.length > 0 ? d.length : null;
}
