/**
 * KIẾN THỨC DÙNG CHUNG về cuongthai.com + chủ trang + sản phẩm (11/12/2026).
 *
 * Một nguồn cho MỌI trợ lý trả lời người ngoài hỏi về trang: bot Messenger fanpage (`src/services/fbBot/`) và — phiên
 * sau — CuongMini chat trên web. Vì vậy chữ ở đây TRUNG LẬP: không nhắc kênh ("bạn đang ở Messenger"…), không chứa lời
 * dặn cách trả lời. Lời dặn riêng của từng kênh nằm ở prompt của kênh đó.
 *
 *   tomTatCot()       — bản cốt lõi ngắn (~1.500–2.500 ký tự), TĨNH, không chạm DB.
 *   kienThucDayDu()   — bản đầy đủ: cốt lõi + chi tiết sản phẩm + phần ĐỘNG (khoá học đã xuất bản, bảng giá Pro trong
 *                       DB), cache 1 giờ. DB hỏng ⇒ vẫn trả phần tĩnh (không bao giờ ném lỗi).
 *
 * Nguồn đối chiếu (đừng bịa thêm — sửa ở đây khi sản phẩm đổi):
 *   frontend/src/app/ct-work/site.ts · frontend/src/app/language/app/site.ts · language/app/pro/page.tsx (giá CT Language
 *   Pro) · frontend/src/app/pro/page.tsx (quyền lợi + cách trả Pro web) · about/aboutProducts.ts ·
 *   billing.service.ts › layBangGiaPro (bảng `pro_plans`) · course.routes.ts (lọc khoá công khai).
 *
 * ⛔ Về chủ trang CHỈ dùng đúng đoạn chủ trang cho phép (11/12/2026). Không thêm tuổi, nơi ở, số điện thoại, trường đang
 * học, mục tiêu cá nhân. Email hỗ trợ dưới đây chủ trang cho phép công khai.
 */
import { logger } from '../../utils/logger.js';

export const LIEN_KET = {
  trangChu: 'https://cuongthai.com',
  khoaHoc: 'https://cuongthai.com/courses',
  academy: 'https://cuongthai.com/academy',
  codeLab: 'https://cuongthai.com/code-lab',
  phongThi: 'https://cuongthai.com/exam',
  lotrinh: 'https://cuongthai.com/roadmap',
  chatAi: 'https://cuongthai.com/chat',
  pro: 'https://cuongthai.com/pro',
  gopY: 'https://cuongthai.com/gop-y',
  gioiThieu: 'https://cuongthai.com/about',
  ctWork: 'https://cuongthai.com/ct-work',
  ctWorkWeb: 'https://cuongthai.com/work',
  ctWorkMayTinh: 'https://cuongthai.com/download/ct-work',
  ctLanguage: 'https://cuongthai.com/language/app',
  ctLanguageWeb: 'https://cuongthai.com/language',
  ctLanguagePro: 'https://cuongthai.com/language/app/pro',
  chatHoTro: 'https://cuongthai.com/messages',
  messenger: 'https://m.me/cuonghoangtech',
  fanpage: 'https://facebook.com/cuonghoangtech',
} as const;

/** Email hỗ trợ — chủ trang cho phép công khai (11/12/2026). */
export const EMAIL_HO_TRO = 'cuongthaihnhe176322@gmail.com';

/** Kênh gặp NGƯỜI THẬT — dùng khi chuyển cho admin. */
export function kenhHoTro(): string {
  return [
    `- Chat hỗ trợ trên web: ${LIEN_KET.chatHoTro} (cần đăng nhập)`,
    `- Messenger fanpage Cuong Hoang Tech: ${LIEN_KET.messenger}`,
    `- Email: ${EMAIL_HO_TRO}`,
    `- Góp ý / báo lỗi trên web: ${LIEN_KET.gopY}`,
  ].join('\n');
}

const COT_LOI = `# cuongthai.com — dữ kiện cốt lõi

## Chủ trang
Hoàng Nghĩa Cường (Cuong Hoang) — developer, ngành Kỹ thuật phần mềm, từng học tại Đại học FPT; tự xây dựng và vận hành cuongthai.com, CT Work, CT Language; fanpage Cuong Hoang Tech (${LIEN_KET.fanpage}) — "learn and build together: software, AI, security & DevOps".

## cuongthai.com
Nền tảng học lập trình: khoá học lập trình / DevOps / AI từ số 0 tới chuyên sâu có video, bài đọc, lab, dự án (${LIEN_KET.khoaHoc}); Academy theo các môn ngành Kỹ thuật phần mềm Đại học FPT (${LIEN_KET.academy}); Code Lab chấm bài tự động (${LIEN_KET.codeLab}); phòng thi, đề các kỳ trước (${LIEN_KET.phongThi}); học ngoại ngữ, luyện phỏng vấn, CV Builder, sân chơi 3D; trợ lý AI CuongMini (${LIEN_KET.chatAi}, VS Code/Cursor, CLI); app máy tính macOS/Windows/Linux.
Gói Pro (${LIEN_KET.pro}): mở mọi khoá Academy, gia sư AI trong bài, AI trong phòng thi và Code Lab, AI cho CV/phỏng vấn/ngoại ngữ, hạn mức AI cao hơn. Trả qua PayOS, chuyển khoản QR hoặc điểm ví; không tự động gia hạn; dùng chung web và app.

## CT Work (${LIEN_KET.ctWork})
App quản lý dự án nhóm kiểu Jira: board, backlog, sprint, bảng tin, chat, họp, tài liệu, theo dõi code GitHub/GitLab, báo cáo kiểm thử mẫu FPT, mẫu đồ án SWP391/SWR302/SWT301, trợ lý AI CuongMini (chỉ đề xuất, có giới hạn mỗi ngày). MIỄN PHÍ trên iPhone/iPad, web (${LIEN_KET.ctWorkWeb}) và app máy tính; không có gói trả phí riêng.

## CT Language (${LIEN_KET.ctLanguage})
App học tiếng Nhật, Trung, Anh cho người Việt từ số 0 tới JLPT, HSK, IELTS, giải thích bằng tiếng Việt: lộ trình mỗi ngày, từ điển, dịch, podcast, học qua video, thi thử, gọi thoại luyện nói với CuongMini, trò chơi học từ. MIỄN PHÍ, không quảng cáo, trên iPhone/iPad và web (${LIEN_KET.ctLanguageWeb}). CT Language Pro tuỳ chọn: 49.000 ₫/tháng hoặc 399.000 ₫/năm, dùng thử 7 ngày.

## Hỗ trợ — gặp người thật
${kenhHoTro()}
Cần người thật: hoàn tiền, thanh toán lỗi, lỗi/khôi phục tài khoản, hợp tác, giá đặc biệt.`;

const CHI_TIET = `# Chi tiết thêm (chỉ dùng khi được hỏi)

## Liên kết khác
- Lộ trình học: ${LIEN_KET.lotrinh} · Giới thiệu: ${LIEN_KET.gioiThieu}
- CT Work app máy tính: ${LIEN_KET.ctWorkMayTinh} · CT Language Pro: ${LIEN_KET.ctLanguagePro}
- Pro của cuongthai.com còn có: CuongMini chế độ Lập trình (đọc/sửa mã, chạy lệnh), chọn model theo việc, trợ lý AI đọc bài ở Tech Trends.

## CT Work
- Board/sprint theo Scrum hoặc Kanban; vai trò Teacher cho giảng viên; dữ liệu đồng bộ tức thì giữa iPhone/iPad, web, app máy tính; dùng chung tài khoản cuongthai.com.
- CuongMini trong CT Work: hỏi về thẻ, tài liệu, sprint; tóm tắt thẻ, tách việc con, sinh test case, soát chất lượng story; "Create with CuongMini" phác kế hoạch dự án từ mô tả ngắn. Câu trả lời gắn nhãn AI-generated; AI có thể sai.
- Chat: kênh nhóm, nhóm riêng, tin 1–1, ảnh, tệp, tin thoại, GIF, thu hồi tin trong 5 phút.
- Hướng dẫn: 65 bài trợ giúp và 12 tập video hướng dẫn trên trang CT Work.
- Đăng nhập bằng tài khoản cuongthai.com hoặc Đăng nhập bằng Apple; xoá tài khoản trong app (Account › Delete account), xoá sau 72 giờ, huỷ được trong khoảng đó.

## CT Language
- Không cần tài khoản để bắt đầu; "Hôm nay 15 phút" xếp sẵn việc ôn/nghe/nói; dịch dùng được offline; 5 trò chơi học từ; sổ tay ôn lặp + widget.
- 1.071 điểm ngữ pháp (N5–N1, HSK 1–6, A1–C1), 124 tập podcast, 214 bộ thủ có thứ tự nét.
- CuongMini: miễn phí 8 câu/ngày, Pro 80 câu/ngày; gửi tối đa 3 ảnh mỗi câu. Gọi thoại: miễn phí 10 lượt nói/ngày. Sổ tay: miễn phí 200 từ, Pro không giới hạn.
- Đăng nhập Apple, Google hoặc GitHub để đồng bộ; tài khoản dùng chung với cuongthai.com.

## cuongthai.com
- Đăng nhập một tài khoản dùng chung cho web, app máy tính, CT Work, CT Language.
- Khoá học có video bài giảng, bài đọc, lab, Code Lab gắn theo bài, dự án cuối khoá.`;

/** Bản cốt lõi ngắn — tĩnh, không chạm DB. */
export function tomTatCot(): string {
  return COT_LOI;
}

// ─── Phần ĐỘNG (DB) ─────────────────────────────────────────────────────────

export interface KhoaHocTomTat { title: string; slug: string; level?: string | null }
export interface GoiPro { name: string; months: number; priceVnd: number }
export interface NguonDong {
  khoaHoc(): Promise<KhoaHocTomTat[]>;
  goiPro(): Promise<GoiPro[]>;
}

/** Nguồn thật: Prisma, nạp lười (module khác import file này không kéo theo kết nối DB). */
export const nguonPrisma: NguonDong = {
  async khoaHoc() {
    const { prisma } = await import('../../config/database.js');
    // Cùng bộ lọc với danh sách công khai (`course.routes.ts`): đã xuất bản, không "sắp ra mắt", không khoá riêng admin,
    // không phải môn Academy (Academy có trang riêng).
    return prisma.course.findMany({
      where: { isPublished: true, status: { notIn: ['COMING_SOON', 'ADMIN_ONLY'] }, semesterId: null },
      select: { title: true, slug: true, level: true },
      orderBy: { title: 'asc' },
      take: 150,
    });
  },
  async goiPro() {
    const { prisma } = await import('../../config/database.js');
    return prisma.proPlan.findMany({
      where: { active: true },
      select: { name: true, months: true, priceVnd: true },
      orderBy: [{ sortOrder: 'asc' }, { months: 'asc' }],
    });
  },
};

const CACHE_MS = 60 * 60 * 1000;
let cache: { luc: number; chu: string } | null = null;

/** Chỉ cho test. */
export function xoaCacheKienThuc(): void { cache = null; }

const dongVN = (n: number) => `${n.toLocaleString('vi-VN')} ₫`;

export function dungPhanDong(khoa: KhoaHocTomTat[], goi: GoiPro[]): string {
  const phan: string[] = [];
  if (khoa.length) {
    phan.push(`## Khoá học đang mở trên cuongthai.com (${khoa.length} khoá; link dạng ${LIEN_KET.khoaHoc}/<slug>)`);
    for (const k of khoa) phan.push(`- ${k.title.trim()} — ${LIEN_KET.khoaHoc}/${k.slug}${k.level ? ` (${k.level})` : ''}`);
  }
  if (goi.length) {
    phan.push(`## Bảng giá gói Pro của cuongthai.com (${LIEN_KET.pro})`);
    for (const g of goi) phan.push(`- ${g.name}: ${dongVN(g.priceVnd)} cho ${g.months} tháng`);
  }
  return phan.join('\n');
}

/**
 * Bản đầy đủ = cốt lõi + chi tiết + phần động. Cache 1 giờ. Không bao giờ ném lỗi: phần động hỏng ⇒ chỉ phần tĩnh
 * (và KHÔNG cache bản thiếu, để lượt sau thử lại).
 */
export async function kienThucDayDu(opts: { nguon?: NguonDong; now?: number } = {}): Promise<string> {
  const now = opts.now ?? Date.now();
  if (!opts.nguon && cache && now - cache.luc < CACHE_MS) return cache.chu;
  const nguon = opts.nguon ?? nguonPrisma;
  let dong = '';
  let ok = true;
  try {
    const [khoa, goi] = await Promise.all([nguon.khoaHoc(), nguon.goiPro()]);
    dong = dungPhanDong(khoa, goi);
  } catch (e) {
    ok = false;
    logger.warn('kienThucCuongThai: không đọc được phần động (DB) — dùng phần tĩnh', { err: (e as Error)?.message });
  }
  const chu = [COT_LOI, CHI_TIET, dong].filter(Boolean).join('\n\n');
  if (ok && !opts.nguon) cache = { luc: now, chu };
  return chu;
}
