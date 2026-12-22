/**
 * Tìm nhanh cho ô ⌘K của web (22/12/2026): khoá học, bài viết, môn Academy, lộ trình.
 *
 * Một lượt gõ = một lời gọi ⇒ phải nhẹ: chỉ chọn cột in ra màn hình, trần nhỏ cho MỖI loại, xếp hạng trong SQL.
 * Bỏ dấu cả hai phía bằng translate() (không cần extension `unaccent`) ⇒ "co so du lieu" khớp "Cơ sở dữ liệu".
 * Mọi TỪ người dùng gõ phải có mặt (thứ tự nào cũng được); khớp ở tên đứng trước khớp ở mô tả.
 *
 * ⛔ Chỉ nội dung CÔNG KHAI: khoá nháp / "Sắp ra mắt" / riêng admin và bài nháp không bao giờ ra. Không tìm người ở đây.
 */
import { Prisma } from '@prisma/client';
import { prisma } from '../config/database.js';
import { RIENG_ADMIN } from './course/quyenNoiDung.js';
import { SAP_RA_MAT } from './khoaSapRaMat.js';

const DAU_VIET = 'àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ';
const KHONG_DAU = 'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd';
const BANG = new Map([...DAU_VIET].map((c, i) => [c, KHONG_DAU[i]!] as const));

/** Trần mỗi loại — đủ cho một khung ⌘K. */
export const TRAN_MOI_LOAI = 5;

/** Câu gõ ⇒ các từ đã bỏ dấu, chữ thường, không còn ký tự đại diện của LIKE. Dưới 2 ký tự ⇒ rỗng (không quét bảng). */
export function tachTu(q: string): string[] {
  const s = [...q.normalize('NFC').slice(0, 80).toLowerCase()].map((c) => BANG.get(c) ?? c).join('').replace(/[%_\\]/g, ' ').trim();
  return s.length < 2 ? [] : s.split(/\s+/).slice(0, 6);
}

const khongDau = (cot: Prisma.Sql) => Prisma.sql`translate(lower(${cot}), ${DAU_VIET}, ${KHONG_DAU})`;

/** `ten` = cột tên, `them` = cột phụ. Trả điều kiện "đủ mọi từ" + hạng (0 tên bắt đầu bằng · 1 đầu một từ · 2 trong tên · 3 chỉ ở phụ). */
function khop(tu: string[], ten: Prisma.Sql, them: Prisma.Sql) {
  const t = khongDau(ten);
  const het = khongDau(Prisma.sql`concat_ws(' ', ${ten}, ${them})`);
  const cum = tu.join(' ');
  return {
    dieuKien: Prisma.join(tu.map((w) => Prisma.sql`${het} LIKE ${`%${w}%`}`), ' AND '),
    hang: Prisma.sql`CASE WHEN ${t} LIKE ${`${cum}%`} THEN 0 WHEN ${t} LIKE ${`% ${cum}%`} OR ${t} LIKE ${`%|||${cum}%`} THEN 1 WHEN ${t} LIKE ${`%${cum}%`} THEN 2 ELSE 3 END`,
  };
}

export interface KetQuaTimNhanh {
  khoaHoc: { slug: string; title: string }[];
  monAcademy: { slug: string; title: string; ma: string | null }[];
  loTrinh: { slug: string; title: string }[];
  baiViet: { slug: string; title: string }[];
}

export const TIM_NHANH_RONG: KetQuaTimNhanh = { khoaHoc: [], monAcademy: [], loTrinh: [], baiViet: [] };

/** Tiêu đề khoá/môn có thể ở dạng `EN|||VI` — trả nguyên, client tách theo ngôn ngữ đang chọn. */
export async function timNhanh(q: string): Promise<KetQuaTimNhanh> {
  const tu = tachTu(q);
  if (!tu.length) return TIM_NHANH_RONG;
  const k = khop(tu, Prisma.sql`title`, Prisma.sql`concat_ws(' ', course_code, replace(slug, '-', ' '), short_description)`);
  const l = khop(tu, Prisma.sql`title`, Prisma.sql`concat_ws(' ', replace(slug, '-', ' '), description)`);
  const b = khop(tu, Prisma.sql`title`, Prisma.sql`concat_ws(' ', array_to_string(tags, ' '), summary)`);
  const congKhai = Prisma.sql`is_published = true AND status NOT IN (${SAP_RA_MAT}, ${RIENG_ADMIN})`;

  const [khoaHoc, monAcademy, loTrinh, baiViet] = await Promise.all([
    prisma.$queryRaw<KetQuaTimNhanh['khoaHoc']>`
      SELECT slug, title FROM courses WHERE ${congKhai} AND semester_id IS NULL AND ${k.dieuKien}
      ORDER BY ${k.hang}, length(title), id LIMIT ${TRAN_MOI_LOAI}`,
    // Môn Academy: trang /academy chỉ hiện status = 'PUBLISHED' của kỳ đang bật.
    prisma.$queryRaw<KetQuaTimNhanh['monAcademy']>`
      SELECT slug, title, course_code AS ma FROM courses
      WHERE is_published = true AND status = 'PUBLISHED'
        AND semester_id IN (SELECT id FROM semesters WHERE is_active = true) AND ${k.dieuKien}
      ORDER BY ${k.hang}, length(title), id LIMIT ${TRAN_MOI_LOAI}`,
    prisma.$queryRaw<KetQuaTimNhanh['loTrinh']>`
      SELECT slug, title FROM roadmaps WHERE status = 'PUBLISHED' AND ${l.dieuKien}
      ORDER BY ${l.hang}, sort_order, id LIMIT ${TRAN_MOI_LOAI}`,
    prisma.$queryRaw<KetQuaTimNhanh['baiViet']>`
      SELECT slug, title FROM tech_trend_articles WHERE status = 'PUBLISHED' AND ${b.dieuKien}
      ORDER BY ${b.hang}, published_at DESC NULLS LAST, id DESC LIMIT ${TRAN_MOI_LOAI}`,
  ]);
  return { khoaHoc, monAcademy, loTrinh, baiViet };
}

export interface BaiKhopTim { slug: string; title: string; khoaSlug: string; khoaTen: string }

/**
 * KH-07: tìm BÀI HỌC trong các khoá công khai (ô tìm ở /courses). Chỉ tên + mô tả ngắn; không đụng thân bài. Bài nháp, khoá nháp,
 * "Sắp ra mắt", riêng admin không bao giờ ra. Mỗi khoá tối đa 3 bài để một khoá không chiếm hết danh sách.
 */
export async function timBaiHoc(q: string, tran = 12): Promise<BaiKhopTim[]> {
  const tu = tachTu(q);
  if (!tu.length) return [];
  const k = khop(tu, Prisma.sql`l.title`, Prisma.sql`l.description`);
  // Đủ mọi từ trong TÊN (thứ tự nào cũng được) luôn đứng trước bài chỉ khớp nhờ mô tả.
  const duTrongTen = Prisma.join(tu.map((w) => Prisma.sql`${khongDau(Prisma.sql`l.title`)} LIKE ${`%${w}%`}`), ' AND ');
  const hang = Prisma.sql`CASE WHEN ${duTrongTen} THEN LEAST(${k.hang}, 2) ELSE 3 END`;
  return prisma.$queryRaw<BaiKhopTim[]>`
    SELECT slug, title, "khoaSlug", "khoaTen" FROM (
      SELECT l.slug, l.title, c.slug AS "khoaSlug", c.title AS "khoaTen", ${hang} AS hang, l.id,
             row_number() OVER (PARTITION BY c.id ORDER BY ${hang}, l.id) AS thu
      FROM lessons l JOIN course_sections s ON s.id = l.section_id JOIN courses c ON c.id = s.course_id
      WHERE l.is_published = true AND l.slug IS NOT NULL AND c.is_published = true AND c.status NOT IN (${SAP_RA_MAT}, ${RIENG_ADMIN})
        AND c.semester_id IS NULL AND ${k.dieuKien}
    ) x WHERE thu <= 3 ORDER BY hang, id LIMIT ${tran}`;
}
