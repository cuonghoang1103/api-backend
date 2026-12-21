import { getServerApiBaseUrl } from '@/lib/server-api';

/** Giá Pro bán trên web, đọc từ bảng giá thật (GET /pro/plans). Hỏng ⇒ mảng rỗng: trang chỉ để link sang /pro, không bịa số. */
export async function layGiaWeb(): Promise<{ thang: number; gia: string }[]> {
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1/pro/plans`, { headers: { accept: 'application/json' }, next: { revalidate: 300 }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) return [];
    const ds = (await r.json())?.data?.plans as { months: number; priceVnd: number }[] | undefined;
    return (ds ?? []).filter((p) => p.months > 0 && p.priceVnd > 0).map((p) => ({ thang: p.months, gia: `${p.priceVnd.toLocaleString('vi-VN')} ₫` }));
  } catch { return []; }
}
