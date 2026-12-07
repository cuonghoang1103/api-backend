/**
 * Máy chủ Next lấy dữ liệu trang chủ v2 (gọi từ `app/page.tsx`, server component).
 *
 * Trang chủ là ISR (`revalidate` ở page.tsx): bản công khai, không cookie, cache chung — chữ marketing + số liệu + thẻ
 * khoá có sẵn trong HTML cho SEO. Lúc `next build` backend không chạy ⇒ mọi phép gọi hỏng nhanh ⇒ trả `null` từng phần,
 * trình duyệt tự gọi lại phần thiếu (`useDuLieuTrangChu`) và lần dựng lại kế tiếp của ISR sẽ có đủ.
 */
import { getServerApiBaseUrl } from '@/lib/server-api';
import {
  demKyAcademy,
  tomTatChuongTrinh,
  tomTatLoTrinh,
  tomTatThongKe,
  type DuLieuTrangChu,
} from './duLieuTrangChu';

async function layJson(duong: string): Promise<unknown> {
  try {
    const res = await fetch(`${getServerApiBaseUrl()}/api/v1${duong}`, {
      headers: { accept: 'application/json' },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: unknown };
    return json?.data ?? null;
  } catch {
    return null;
  }
}

export async function layDuLieuTrangChu(): Promise<DuLieuTrangChu> {
  const [ct, lt, cl, ab, ky] = await Promise.all([
    layJson('/courses/chuong-trinh'),
    layJson('/roadmaps'),
    layJson('/code-lab/stats'),
    layJson('/about/stats'),
    layJson('/academy/semesters'),
  ]);
  return {
    chuongTrinh: tomTatChuongTrinh(ct as Parameters<typeof tomTatChuongTrinh>[0]),
    loTrinh: tomTatLoTrinh(lt as Parameters<typeof tomTatLoTrinh>[0]),
    thongKe: tomTatThongKe(cl, ab),
    soKyAcademy: demKyAcademy(ky),
  };
}
