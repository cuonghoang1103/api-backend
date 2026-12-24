/**
 * Nhãn "khoá đang soạn" ở /roadmap lấy từ TRẠNG THÁI THẬT của khoá (24/12/2026), hỏi CSDL lúc trả API.
 *
 * Trước đó là một danh sách gõ tay trong seed: khoá soạn xong (Python, RAG, AI Agents…) vẫn mang nhãn và mất link vào khoá,
 * vì không ai nhớ xoá dòng của nó. Nay cùng một luật với thẻ khoá ở /courses (`laDangSoan`, services/khoaDaSoan.ts):
 * khoá MỞ = đã xuất bản, có bài, và không còn "đang soạn". Không mở ⇒ bước thôi trỏ vào khoá, nói rõ đang soạn, thêm nguồn học tạm.
 */
import { prisma } from '../config/database.js';
import { demBaiDaSoan, laDangSoan, type SoLieuSoan } from './khoaDaSoan.js';
import { NGUON_TAM } from './roadmap.seed.trang-thai.js';

const VI = 'Khoá này trên web mới có bài mở đầu, phần còn lại đang soạn. Trong lúc chờ, học bằng các bài và nguồn ở ngay bước này.';
const EN = 'This course only has its opening lessons on this site so far; the rest is in progress. While you wait, study with the lessons and resources in this step.';

export interface BuocCoKhoa {
  title: string; subtitle: string | null; description: string | null; linkType: string | null; linkRef: string | null; resources: unknown;
}

/** Khoá học được ngay: có bài và không còn "đang soạn". Không có số liệu (chưa có khoá, chưa xuất bản) ⇒ chưa mở. */
export const laKhoaMo = (s: SoLieuSoan | undefined): boolean => Boolean(s && s.soBai > 0 && !laDangSoan(s));

export const slugKhoaCua = (n: Pick<BuocCoKhoa, 'linkType' | 'linkRef'>): string | null => (n.linkType === 'course' && n.linkRef ? n.linkRef : null);
/** Bước CHÍNH LÀ khoá ("Khoá X"); bước khác chỉ dẫn tới khoá để đọc thêm. */
const laBuocKhoa = (n: BuocCoKhoa): boolean => n.title.startsWith('Khoá ');
const noi = (a: string | null, b: string): string => (a ? `${a} ${b}` : b);

/** Áp trạng thái lên một bước. Khoá đang mở ⇒ trả đúng đối tượng cũ. */
export function ganDangSoan<T extends BuocCoKhoa>(n: T, chuaMo: ReadonlySet<string>): T {
  const slug = slugKhoaCua(n);
  if (!slug || !chuaMo.has(slug)) return n;
  const boLink = { ...n, linkType: null, linkRef: null };
  if (!laBuocKhoa(n)) return boLink;
  const cu = Array.isArray(n.resources) ? (n.resources as Array<{ url: string }>) : [];
  const daCo = new Set(cu.map((r) => r.url));
  return {
    ...boLink,
    subtitle: `${n.subtitle ? `${n.subtitle} · ` : ''}khoá đang soạn`,
    description: noi(n.description, VI),
    resources: [...cu, ...(NGUON_TAM[slug] ?? []).filter((r) => !daCo.has(r.url))],
  };
}

/** Bản tiếng Anh của cùng bước (mô tả EN nằm ở tệp dịch, không đi cùng bước trong CSDL). */
export const moTaEnDangSoan = (n: BuocCoKhoa, moTaEn: string | null, chuaMo: ReadonlySet<string>): string | null => {
  const slug = slugKhoaCua(n);
  return slug && chuaMo.has(slug) && laBuocKhoa(n) && moTaEn ? noi(moTaEn, EN) : moTaEn;
};

const GIU_MS = 5 * 60_000;
const dem = new Map<string, { luc: number; mo: boolean }>();
/** Chỉ dùng cho test. */
export const xoaDemKhoaMo = (): void => dem.clear();

/** Trong các khoá được nhắc, khoá nào CHƯA mở. Nhớ 5 phút: khoá đổi trạng thái theo lượt deploy, không theo giây. */
export async function khoaChuaMo(slugs: Iterable<string>): Promise<Set<string>> {
  const can = [...new Set(slugs)]; const gio = Date.now();
  const hoi = can.filter((s) => !(gio - (dem.get(s)?.luc ?? 0) < GIU_MS));
  if (hoi.length) {
    const khoa = await prisma.course.findMany({ where: { slug: { in: hoi }, isPublished: true }, select: { id: true, slug: true } });
    const so = await demBaiDaSoan(khoa.map((k) => k.id));
    const id = new Map(khoa.map((k) => [k.slug, k.id]));
    for (const s of hoi) dem.set(s, { luc: gio, mo: laKhoaMo(so.get(id.get(s) ?? -1)) });
  }
  return new Set(can.filter((s) => !dem.get(s)?.mo));
}
