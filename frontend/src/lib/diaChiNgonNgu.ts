/**
 * Trang có ĐỊA CHỈ RIÊNG cho từng ngôn ngữ (24/12/2026) — hiện chỉ bài giáo trình:
 *   /courses/<khoá>/giao-trinh/<bài>      địa chỉ chính (Anh); ai đã chọn tiếng Việt bằng cookie vẫn đọc tiếng Việt ở đây như trước
 *   /vi/courses/<khoá>/giao-trinh/<bài>   luôn tiếng Việt, kể cả khi cookie là EN — để Google thấy bản tiếng Việt
 * THUẦN và nhỏ vì LocaleContext (có mặt ở mọi trang) dùng. Thêm loại trang khác thì mở rộng MAU + thêm route dưới app/vi.
 */
export type NgonDiaChi = 'en' | 'vi';

const MAU = /^(\/vi)?(\/courses\/[^/]+\/giao-trinh\/[^/]+)\/?$/;

/** Ngôn ngữ mà địa chỉ BẮT BUỘC; null = theo lựa chọn của người đọc (cookie), kể cả địa chỉ tiếng Anh. */
export const ngonBatBuoc = (duong: string | null | undefined): 'vi' | null => (MAU.exec(duong ?? '')?.[1] ? 'vi' : null);

/** Địa chỉ của CÙNG trang ở ngôn ngữ `ngon`; null nếu trang này không có địa chỉ riêng theo ngôn ngữ. */
export function diaChiTheoNgon(duong: string | null | undefined, ngon: NgonDiaChi): string | null {
  const m = MAU.exec(duong ?? '');
  return m ? `${ngon === 'vi' ? '/vi' : ''}${m[2]}` : null;
}

export const duongGiaoTrinh = (khoa: string, bai: string, ngon: NgonDiaChi = 'en') => `${ngon === 'vi' ? '/vi' : ''}/courses/${khoa}/giao-trinh/${encodeURIComponent(bai)}`;
