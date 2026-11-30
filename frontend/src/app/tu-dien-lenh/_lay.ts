/**
 * ⌨️ Từ điển lệnh — gọi backend NỘI BỘ từ server component (SSR cho SEO). Lỗi/timeout ⇒ null (trang client tự gọi lại).
 */
import { cache } from 'react';
import { getServerApiBaseUrl } from '@/lib/server-api';
import type { ChiMucTuDien, ChiTietLenh } from '@/lib/tuDienLenh';

async function lay<T>(duong: string): Promise<T | null | 'khong-co'> {
  try {
    const res = await fetch(`${getServerApiBaseUrl()}/api/v1/tu-dien-lenh${duong}`, {
      headers: { accept: 'application/json' },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(4000),
    });
    if (res.status === 404) return 'khong-co';
    if (!res.ok) return null;
    return ((await res.json())?.data as T) ?? null;
  } catch {
    return null;
  }
}

export const layChiMuc = cache(async () => {
  const d = await lay<ChiMucTuDien>('/chi-muc');
  return d === 'khong-co' ? null : d;
});
export const layLenh = cache((slug: string) => lay<ChiTietLenh>(`/lenh/${encodeURIComponent(slug)}`));

export const SITE_URL = 'https://cuongthai.com';
