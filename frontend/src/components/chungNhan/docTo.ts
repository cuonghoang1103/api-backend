/** Đọc tờ ở máy chủ Next: dựng tiêu đề, mô tả, ảnh chia sẻ và lần vẽ đầu. Chỉ dùng trong server component / route handler. */
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { headerIpKhach } from '@/lib/backendServer';
import { getServerApiBaseUrl } from '@/lib/server-api';
import type { NN, ToTra } from './chu';

export type KetQua = { tt: 'co'; to: ToTra } | { tt: 'khong-co' | 'loi' };
export const docTo = cache(async (ma: string): Promise<KetQua> => {
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1/certificates/verify/${encodeURIComponent(ma)}`, {
      headers: { accept: 'application/json', ...headerIpKhach({ headers: headers() }) }, cache: 'no-store', signal: AbortSignal.timeout(6000),
    });
    if (r.status === 404 || r.status === 400) return { tt: 'khong-co' };
    if (!r.ok) return { tt: 'loi' };
    const j = await r.json(); return j?.data ? { tt: 'co', to: { trangThai: 'HIEU_LUC', ...j.data } as ToTra } : { tt: 'loi' };
  } catch { return { tt: 'loi' }; }
});
/** Ngôn ngữ trang: ?nn trên đường dẫn, rồi lựa chọn đã lưu, rồi mặc định của tờ. */
export function nnTrang(q: string | string[] | undefined, macDinh: NN = 'vi'): NN {
  if (q === 'vi' || q === 'en') return q;
  const c = cookies().get('locale')?.value; return c === 'vi' || c === 'en' ? c : macDinh;
}
/** Ảnh chia sẻ đi qua tên miền trang (robots.txt cấm /api/ nên vài bộ xem trước không tải ảnh ở đó). */
export async function anhChiaSe(req: Request, ma: string, nn: NN): Promise<Response> {
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1/certificates/tep/${encodeURIComponent(ma)}/chia-se.png?nn=${nn}`, { headers: headerIpKhach(req), cache: 'no-store', signal: AbortSignal.timeout(15_000) });
    if (r.ok) return new Response(await r.arrayBuffer(), { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=600' } });
  } catch { /* rơi xuống ảnh chung */ }
  return new Response(null, { status: 302, headers: { Location: '/opengraph-image', 'Cache-Control': 'no-store' } });
}
