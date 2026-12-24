/**
 * CỬA DUY NHẤT của khung chat vào bảng `document_chunks` (24/12/2026). Bảng này dùng chung cho nhiều thứ: bài học, tài liệu admin nạp, sổ riêng của robot…
 * nên mặc định là ĐÓNG: loại nào không có tên trong `LOAI_CONG_KHAI` thì khung chat không bao giờ đọc. Thêm loại mới vào bảng mà muốn chat đọc được
 * thì phải thêm vào đây, sau khi chắc nội dung ai xem cũng được.
 */
import { prisma } from '../../config/database.js';
import { boKhoiGap } from '../courseTutor.context.js';
import { kieuDe } from '../courseTutor.caKhoa.js';
import { COT_QUYEN, hieuLucKhoa } from '../course/cheDoQuyen.js';
import { baiHocThuCuaKhoa } from '../course/hocThu.js';
import { coQuyenHocKhoa } from '../course/quyenNoiDung.js';

/* `pricing`, `service` cố ý KHÔNG có mặt: giá Pro đọc từ bảng gói đang bán, còn trang nhận dự án không niêm yết giá. Tài liệu cũ hai loại đó chỉ có thể nói lệch. */
/** Bài học của các môn; từng mẩu còn phải qua `locMauBaiHoc`. */
export const LOAI_BAI_HOC = 'khoa-hoc';
export const LOAI_CONG_KHAI: readonly string[] = [LOAI_BAI_HOC, 'faq', 'blog', 'projects', 'skills'];

/** Loại được phép tìm. Người dùng gửi loại không công khai (hoặc không phải chuỗi) ⇒ coi như không gửi. */
export const loaiDuocTim = (yeuCau: unknown): string[] => (typeof yeuCau === 'string' && LOAI_CONG_KHAI.includes(yeuCau) ? [yeuCau] : [...LOAI_CONG_KHAI]);
/** Số mẩu mỗi lượt, 1–10. */
export const soMau = (n: unknown): number => { const v = Math.floor(Number(n)); return Number.isFinite(v) && v >= 1 ? Math.min(v, 10) : 5; };

export interface Mau { content: string; documentId: string; documentType: string; metadata?: unknown; /** Tên và địa chỉ thật của bài chứa mẩu này, để câu trả lời dẫn đúng bài. */ bai?: { ten: string; link: string } }

/** Tài liệu nạp từ hồi trang mới làm: số năm kinh nghiệm, tên miền và tài khoản không còn dùng. Mẩu nào còn mang thì bỏ cả mẩu. */
const DA_CU = /\d ?\+? ?(năm|years?)( of)? (kinh nghiệm|experience)|cuonghoang\.dev|(github\.com|linkedin\.com\/in|twitter\.com|x\.com)\/cuonghoangdev|CuongHoangswit|843a37258/i;

/** Cùng cách bỏ thẻ với `scripts/nap-kho-mon-hoc.mjs`, rồi chỉ giữ chữ và số để so. */
const chuTron = (html: string): string => html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();

/**
 * Mẩu bài học chỉ được dùng khi bài và khoá đang mở công khai, bài không phải bài quiz hay bài chữa đề, và chữ của mẩu vẫn nằm trong phần HIỆN của bài
 * (khối gập là chỗ để lời giải). Khoá không miễn phí thì chỉ người có quyền học mới nhận, người khác chỉ nhận bài học thử. Không đối chiếu được thì bỏ.
 */
export async function locMauBaiHoc<T extends Mau>(ds: T[], userId?: number): Promise<T[]> {
  const ma = (m: Mau) => Number((m.metadata as { lessonId?: unknown } | null)?.lessonId) || 0;
  const can = [...new Set(ds.filter((m) => m.documentType === LOAI_BAI_HOC).map(ma).filter(Boolean))];
  const bai = can.length ? await prisma.lesson.findMany({
    where: { id: { in: can }, isPublished: true, section: { course: { isPublished: true, status: { notIn: ['COMING_SOON', 'ADMIN_ONLY', 'DRAFT'] } } } },
    select: { id: true, title: true, slug: true, lessonType: true, content: true, section: { select: { title: true, course: { select: { ...COT_QUYEN, slug: true } } } } },
  }) : [];
  const duoc = new Map<number, true | Set<number>>();
  await Promise.all([...new Map(bai.map((b) => [b.section.course.id, b.section.course])).values()].map(async (c) => { duoc.set(c.id, (await hieuLucKhoa(c)).kieu === 'FREE' || (!!userId && await coQuyenHocKhoa(userId, c.id)) ? true : await baiHocThuCuaKhoa(c.id)); }));
  const xem = (b: (typeof bai)[number]) => { const d = duoc.get(b.section.course.id); return d === true || !!d?.has(b.id); };
  const theo = new Map(bai.filter((b) => xem(b) && !kieuDe({ ten: b.title, slug: b.slug, loai: b.lessonType }, b.section.title)).map((b) => [b.id, chuTron(boKhoiGap(b.content))]));
  const noi = new Map(bai.map((b) => [b.id, { ten: b.title, link: `https://cuongthai.com/courses/${b.section.course.slug}/learn?lessonId=${b.id}` }]));
  return ds.filter((m) => {
    if (m.documentType !== LOAI_BAI_HOC) return LOAI_CONG_KHAI.includes(m.documentType) && !DA_CU.test(m.content);
    const than = chuTron(m.content.replace(/^\[[^\n]*\]\n/, '')); return than.length > 0 && !!theo.get(ma(m))?.includes(than);
  }).map((m) => (m.documentType === LOAI_BAI_HOC && noi.has(ma(m)) ? { ...m, bai: noi.get(ma(m)) } : m));
}
