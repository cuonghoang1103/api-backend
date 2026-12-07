/**
 * Chọn khoá / môn cho khu "Nổi bật · Đang hot · Nâng cao" ở /courses và /academy (giai đoạn 7b, 07/12/2026).
 *
 * MỌI tiêu chí đọc từ dữ liệu THẬT (API công khai + sổ DONE `lib/khoaDu100.ts`), không gõ cứng thứ hạng:
 *
 *  Điều kiện vào khu (cả ba tab): khoá học được ngay — KHÔNG "Sắp ra mắt", KHÔNG "Đang soạn" (dưới 20% bài đã soạn),
 *  có ít nhất 1 bài. Lý do: khu này mời bấm "Học ngay" — dẫn người ta vào một khung rỗng là lừa.
 *
 *  Huy hiệu (mỗi thẻ tối đa 2, ưu tiên huy hiệu của tab đang xem):
 *   · Hot      — slug thuộc CHU_DE_HOT (chủ đề đang được tuyển/săn đón: AI/LLM, System Design, Spring Boot, Next.js,
 *                Node.js, TypeScript, Docker/K8s, Cloud, CI/CD, CSDL) — danh sách ở dưới, sửa ở đây.
 *   · Mới      — có trong sổ DONE và NGÀY KIỂM trong vòng NGAY_MOI ngày (vừa đủ video giọng mới).
 *   · Nổi bật  — có trong sổ DONE (xanh hoặc đỏ) HOẶC ≥ GIO_NOI_BAT giờ video.
 *   · Nâng cao — level INTERMEDIATE/ADVANCED.
 *
 *  Thứ tự:
 *   · Nổi bật  — điểm = giờ video + 15 (DONE xanh) / 8 (DONE đỏ) + 3 (Hot) + số bài/40.
 *   · Đang hot — chỉ khoá Hot; giờ video giảm dần, hoà thì số bài.
 *   · Nâng cao — chỉ khoá không phải BEGINNER; giờ video giảm dần, hoà thì số bài.
 *
 * Academy (môn FPT): API theo kỳ không có giờ video ⇒ dùng danh sách môn ngành SE do chủ web chọn (Node.js · React Native
 * · .NET · đồ án) + môn "mùa thi" (môn hay trượt / có phòng thi, đề PE-FE trên web), xếp theo số bài; DONE vẫn đọc từ sổ.
 */
import type { MonChuongTrinh } from '@/types';
import { khoaDu100 } from '@/lib/khoaDu100';

export type LoaiHuyHieu = 'hot' | 'moi' | 'noiBat' | 'nangCao';
export type TabNoiBat = 'noiBat' | 'hot' | 'nangCao';

export interface MucNoiBat {
  khoa: string;
  href: string;
  ten: string;
  moTa: string | null;
  anh: string | null;
  /** Chữ thay ảnh khi không có/không tải được ảnh bìa (mã môn hoặc tên ngắn). */
  chuThay: string;
  /** Dòng nhỏ trên tên (kỳ · ngành / mã môn · kỳ). */
  tren: string;
  /** Thông số dưới mô tả (số bài, giờ video). */
  duoi: string[];
  huyHieu: LoaiHuyHieu[];
  /** Vì sao được chọn — đọc qua `title` của thẻ (minh bạch tiêu chí). */
  lyDo: string;
}

export const SO_MUC = 8;
export const NGAY_MOI = 21;
export const GIO_NOI_BAT = 10;

/** Chủ đề "đang hot" — khoá /courses. Thêm/bớt ở đây (slug khoá). */
export const CHU_DE_HOT: ReadonlySet<string> = new Set([
  // AI / LLM
  'ai-coding', 'llm-apps', 'ai-agents', 'rag-vector-search', 'mlops-llmops', 'machine-learning',
  // Kiến trúc / System Design
  'system-design', 'software-architecture', 'api-design', 'distributed-systems',
  // Backend được tuyển nhiều
  'spring-boot', 'nodejs', 'nestjs', 'typescript', 'redis', 'postgresql',
  // Frontend
  'nextjs', 'react', 'tailwind-css',
  // DevOps / Cloud
  'docker', 'kubernetes', 'github-actions', 'cloud-aws',
]);

/** Môn Academy nổi bật theo ngành SE (chuyên ngành hẹp Node.js / React Native / .NET + đồ án) — mã môn. */
export const MON_SE_NOI_BAT: readonly string[] = ['SDN302', 'MMA301', 'WDP301', 'PRN212', 'PRN222', 'PRN232', 'SWP391', 'FER202'];
/** Môn "đang hot mùa thi" — môn nền hay trượt, có đề PE/FE/PT trong Phòng thi (mã môn). */
export const MON_MUA_THI: readonly string[] = ['PRF192', 'PRO192', 'CSD201', 'DBI202', 'LAB211', 'MAD101', 'JPD113', 'JPD123', 'SWT301', 'SWR302', 'OSG202', 'MAS291'];

function ngayDdMmYyyy(s: string): number {
  const [d, m, y] = s.split('/').map(Number);
  return d && m && y ? Date.UTC(y, m - 1, d) : NaN;
}

/** DONE mới trong `NGAY_MOI` ngày (so với `bayGio`). */
export function laMoi(slug: string, bayGio: number): string | null {
  const done = khoaDu100(slug);
  if (!done) return null;
  const t = ngayDdMmYyyy(done.ngay);
  return Number.isFinite(t) && bayGio - t <= NGAY_MOI * 86_400_000 && bayGio >= t ? done.ngay : null;
}

export function hocDuoc(m: Pick<MonChuongTrinh, 'sapRaMat' | 'dangSoan' | 'totalLessons'>): boolean {
  return !m.sapRaMat && !m.dangSoan && m.totalLessons > 0;
}

/** Huy hiệu của một khoá /courses, xếp theo thứ tự ưu tiên của tab (tối đa 2). */
export function huyHieuKhoa(m: MonChuongTrinh, tab: TabNoiBat, bayGio: number): LoaiHuyHieu[] {
  const gio = m.totalDurationSeconds / 3600;
  const co: Record<LoaiHuyHieu, boolean> = {
    hot: CHU_DE_HOT.has(m.slug),
    moi: laMoi(m.slug, bayGio) != null,
    noiBat: Boolean(khoaDu100(m.slug)) || gio >= GIO_NOI_BAT,
    nangCao: m.level !== 'BEGINNER',
  };
  const thuTu: LoaiHuyHieu[] =
    tab === 'hot' ? ['hot', 'moi', 'noiBat', 'nangCao'] : tab === 'nangCao' ? ['nangCao', 'hot', 'moi', 'noiBat'] : ['moi', 'hot', 'noiBat', 'nangCao'];
  return thuTu.filter((k) => co[k]).slice(0, 2);
}

export function diemNoiBat(m: MonChuongTrinh): number {
  const done = khoaDu100(m.slug);
  return (
    m.totalDurationSeconds / 3600 +
    (done?.mau === 'xanh' ? 15 : done?.mau === 'do' ? 8 : 0) +
    (CHU_DE_HOT.has(m.slug) ? 3 : 0) +
    m.totalLessons / 40
  );
}

const theoGioRoiBai = (a: MonChuongTrinh, b: MonChuongTrinh) =>
  b.totalDurationSeconds - a.totalDurationSeconds || b.totalLessons - a.totalLessons;

/** Ba danh sách khoá /courses (đã lọc + xếp, mỗi danh sách ≤ SO_MUC). */
export function chonKhoaNoiBat(tatCa: MonChuongTrinh[]): Record<TabNoiBat, MonChuongTrinh[]> {
  const duoc = tatCa.filter(hocDuoc);
  return {
    noiBat: [...duoc].sort((a, b) => diemNoiBat(b) - diemNoiBat(a)).slice(0, SO_MUC),
    hot: duoc.filter((m) => CHU_DE_HOT.has(m.slug)).sort(theoGioRoiBai).slice(0, SO_MUC),
    nangCao: duoc.filter((m) => m.level !== 'BEGINNER').sort(theoGioRoiBai).slice(0, SO_MUC),
  };
}
