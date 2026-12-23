import { getServerApiBaseUrl } from '@/lib/server-api';
import type { BaiXetChiMuc } from './giaoTrinhSeo';

/** Next chỉ nhớ được câu trả lời dưới 2 MB; 55 khoá là ~1,7 MB ⇒ hỏi từng nhúm. */
const MOT_NHUM = 12;

async function motNhum(khoa: readonly string[], hetGioMs: number): Promise<BaiXetChiMuc[] | null> {
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1/courses/giao-trinh/chi-muc?lang=en&khoa=${khoa.map(encodeURIComponent).join(',')}`, {
      headers: { accept: 'application/json' }, next: { revalidate: 3600 }, signal: AbortSignal.timeout(hetGioMs),
    });
    const d = r.ok ? (await r.json())?.data : null;
    return Array.isArray(d) ? d : null;
  } catch { return null; }
}

/**
 * Kê bài giáo trình của các khoá (phía máy chủ). `lang=en`: bot không có cookie nên nhận bản tiếng Anh ⇒ đếm chữ của đúng bản đó.
 * Backend nhớ một giờ, ở đây nhớ thêm một giờ. `null` = có nhúm hỏng: người gọi tự quyết (sitemap trả 503, trang khoá bỏ mục này).
 */
export async function keBaiGiaoTrinh(khoa: readonly string[], hetGioMs = 4000): Promise<BaiXetChiMuc[] | null> {
  const nhum = Array.from({ length: Math.ceil(khoa.length / MOT_NHUM) }, (_, i) => khoa.slice(i * MOT_NHUM, (i + 1) * MOT_NHUM));
  const ra = await Promise.all(nhum.map((n) => motNhum(n, hetGioMs)));
  return ra.some((x) => x === null) ? null : (ra as BaiXetChiMuc[][]).flat();
}
