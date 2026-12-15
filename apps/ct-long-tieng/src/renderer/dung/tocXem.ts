/**
 * Xem trước clip CHẠY NGƯỢC / ĐÓNG BĂNG KHUNG (J7): chuỗi phát của <video> thay clip J7 bằng clip phát xuôi trên tệp
 * dựng sẵn (`shared/tepJ7.ts`) — đúng tệp bản xuất đọc ⇒ xem trước = bản xuất. Tệp chưa có thì nhờ main dựng (nền) và tạm
 * phát xuôi / gần đứng với thời lượng đúng; dựng xong tự thay.
 */
import { useEffect, useMemo, useState } from 'react';
import type { Clip } from '../../shared/duAn';
import { chuoiTrenTep, khoaJ7, TIEN_TO_J7, yeuCauJ7, type YeuCauJ7 } from '../../shared/tepJ7';

/** URL đã dựng theo khoá J7 (dùng chung cho mọi trình dựng đang mở — tệp nằm ở thư mục tư liệu của app). */
const urlJ7 = new Map<string, string>();
const dangHoi = new Set<string>();

/** URL phát của nguồn `@j7:<khoá>` (null = chưa dựng xong / không phải nguồn J7). */
export const srcJ7 = (nguon: string): string | null => (nguon.startsWith(TIEN_TO_J7) ? urlJ7.get(nguon.slice(TIEN_TO_J7.length)) ?? null : null);

/** Nhờ main dựng tệp J7 (nếu chưa có) — trả URL hoặc lời báo. Công cụ Trợ lý chờ cái này trước khi báo xong. */
export async function dungTepJ7(mucId: string, y: YeuCauJ7): Promise<{ url?: string; loi?: string }> {
  const k = khoaJ7(y);
  const co = urlJ7.get(k);
  if (co) return { url: co };
  const r = await window.ctlt.tepJ7(mucId, y);
  if (r.ok && r.url) { urlJ7.set(k, r.url); window.dispatchEvent(new Event('ctlt-tep-j7')); return { url: r.url }; }
  return { loi: r.loi ?? 'Không dựng được tệp.' };
}

/** Chuỗi để <video> phát: clip J7 ⇒ clip trên tệp dựng sẵn; tệp thiếu thì gọi main dựng nền. */
export function useChuoiPhat(chuoi: Clip[], mucId: string, ranh: string): Clip[] {
  const [lan, datLan] = useState(0);
  useEffect(() => { const f = () => datLan((x) => x + 1); window.addEventListener('ctlt-tep-j7', f); return () => window.removeEventListener('ctlt-tep-j7', f); }, []);
  const banCua = (n: string): 'vi' | 'viGoc' => (n === '' && ranh === 'viGoc' ? 'viGoc' : 'vi');
  useEffect(() => {
    for (const c of chuoi) {
      const y = yeuCauJ7(c, banCua(c.nguon));
      if (!y) continue;
      const k = `${mucId}\u0000${khoaJ7(y)}`;
      if (urlJ7.has(khoaJ7(y)) || dangHoi.has(k)) continue;
      dangHoi.add(k);
      void dungTepJ7(mucId, y).finally(() => dangHoi.delete(k));
    }
  }, [chuoi, mucId, ranh]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(() => chuoiTrenTep(chuoi, banCua, (k) => urlJ7.has(k)), [chuoi, ranh, lan]); // eslint-disable-line react-hooks/exhaustive-deps
}
