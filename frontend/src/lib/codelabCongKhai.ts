/**
 * Code Lab: phần nào của đề được phép nằm trong HTML máy chủ (24/12/2026). THUẦN, có test soát toàn bộ content/codelab.
 *
 * Trước: HTML gốc của ~12.600 trang bài trống trơn, đề chỉ hiện sau JavaScript ⇒ Google không nhận. Nay máy chủ đưa sẵn ĐÚNG
 * phần để đọc; lời giải, gợi ý, bộ kiểm, mã khởi đầu không bao giờ đi kèm (HTML lẫn dữ liệu RSC).
 */
import type { CodeExercise, CodeTrack } from '@/types/code-lab';
import { sortEasyToHard } from './codelabUi';

/** Một đề trong bộ Trước/Sau. */
export interface DeKe { slug: string; title: string; difficulty: CodeExercise['difficulty']; sortOrder: number }

/**
 * Bản đề do máy chủ dựng. KHÔNG có nội dung gợi ý, lỗi hay gặp, mã khởi đầu, bộ kiểm, lời giải: trong đó chỉ có SỐ LƯỢNG
 * (để hiện đúng các tab ngay từ đầu). Bản đủ do trình duyệt tự lấy bằng phiên của người xem.
 */
export type DeCongKhai = CodeExercise & { soGoiY: number; soLoiHay: number; tenTepKhoiDau: string[]; ngonLam: Array<'java' | 'python'> };
export interface BanDauBai { de: DeCongKhai; anhEm: DeKe[] }

/** DANH SÁCH TRẮNG — trường không có tên ở đây không bao giờ vào HTML/RSC, kể cả khi API thêm trường mới. */
export const TRUONG_DE_CONG_KHAI = [
  'id', 'moduleId', 'trackId', 'title', 'slug', 'difficulty', 'sortOrder', 'status', 'language', 'points', 'estimatedMinutes',
  'kind', 'gradeKind', 'tags', 'concepts', 'prerequisites',
  'problemHtml', 'problemHtmlVi', 'inputSpec', 'outputSpec', 'constraints', 'glossaryJson',
  'briefPdfUrl', 'briefFileUrl', 'githubUrl', 'sourceUrl', 'diagramImageUrl', 'diagramMermaid', 'imagesJson', 'youtubeUrl', 'referenceUrl',
  'videoRef', 'hasDemo', 'hasSolution', 'solutionLocked', 'createdAt', 'updatedAt',
] as const;

type Tho = Record<string, unknown>;
const laObj = (v: unknown): v is Tho => !!v && typeof v === 'object' && !Array.isArray(v);
const chon = (o: unknown, ten: readonly string[]): Tho => {
  const ra: Tho = {};
  if (laObj(o)) for (const k of ten) if (o[k] !== undefined) ra[k] = o[k];
  return ra;
};
const mang = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** Khung bộ kiểm: đủ để biết "có máy chấm", số kiểm và thang điểm — không có kiểm nào. */
function khungBoKiem(tj: unknown): Tho | null {
  if (!laObj(tj)) return null;
  return {
    loai: String(tj.loai ?? ''),
    soKiem: typeof tj.soKiem === 'number' ? tj.soKiem : mang(tj.kiem).length,
    ...(Array.isArray(tj.thangDiem) ? { thangDiem: tj.thangDiem.map((t) => chon(t, ['ma', 'ten', 'diem'])) } : {}),
    ...(tj.chayTaiMay ? { chayTaiMay: true } : {}),
    ...(tj.javaVao ? { javaVao: true } : {}),
  };
}

export function rutDe(tho: unknown): DeCongKhai | null {
  if (!laObj(tho) || typeof tho.slug !== 'string' || typeof tho.title !== 'string') return null;
  const de: Tho = chon(tho, TRUONG_DE_CONG_KHAI);
  de.examplesJson = mang(tho.examplesJson).map((e) => chon(e, ['input', 'output', 'explanation']));
  if (laObj(tho.module)) de.module = chon(tho.module, ['id', 'name', 'slug']);
  if (laObj(tho.track)) de.track = chon(tho.track, ['id', 'name', 'slug', 'language', 'color', 'groupId']);
  de.testsJson = khungBoKiem(tho.testsJson);
  de.soGoiY = mang(tho.hintsJson).filter(Boolean).length;
  de.soLoiHay = mang(tho.mistakesJson).length;
  de.tenTepKhoiDau = mang(tho.starterCodeJson).map((b) => (laObj(b) ? String(b.name ?? '') : '')).filter(Boolean);
  const ngon = mang(laObj(tho.testsJson) && laObj(tho.testsJson.daNgon) ? tho.testsJson.daNgon.ngon : null);
  de.ngonLam = (['java', 'python'] as const).filter((n) => ngon.includes(n));
  return de as unknown as DeCongKhai;
}

/** Lộ trình một môn: đủ để dựng mục lục và danh sách bài, bỏ thẻ, lượt xem, ngày tháng (môn lớn có 528 bài). */
export function rutMon(tho: unknown): CodeTrack | null {
  if (!laObj(tho) || typeof tho.slug !== 'string' || typeof tho.name !== 'string') return null;
  return {
    ...chon(tho, ['id', 'groupId', 'name', 'slug', 'language', 'description', 'icon', 'color', 'docsUrl', 'level', 'sortOrder', 'status']),
    ...(laObj(tho.group) ? { group: chon(tho.group, ['id', 'name', 'slug']) } : {}),
    modules: mang(tho.modules).map((m) => ({
      ...chon(m, ['id', 'trackId', 'name', 'slug', 'description', 'level', 'sortOrder', 'hasLesson']),
      exercises: mang((m as Tho)?.exercises).map((e) => chon(e, ['id', 'title', 'slug', 'difficulty', 'sortOrder', 'estimatedMinutes', 'kind', 'gradeKind'])),
    })),
  } as unknown as CodeTrack;
}

/** Bộ Trước/Sau của một đề: các đề cùng bài học, Dễ → Khó. Một luật cho HTML máy chủ và trình duyệt. */
export function deCungBaiHoc(mon: CodeTrack | null | undefined, moduleSlug: string): DeKe[] {
  let mods = [...(mon?.modules ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const dung = mods.find((m) => m.slug === moduleSlug);
  if (dung) mods = [dung];
  return mods.flatMap((m) => sortEasyToHard(m.exercises ?? []))
    .map((e) => ({ slug: e.slug, title: e.title, difficulty: e.difficulty, sortOrder: e.sortOrder }));
}
