/**
 * PBTAY — gắn `TheoDoiSuaTay` (phienBanTay.ts) vào một lần mở trình dựng: tạo trong effect (StrictMode chạy effect hai
 * lần ⇒ bộ cũ đóng rỗng, không lưu gì), đăng ký theo mục cho TroLyAi, đóng dự án / tải lại ⇒ tự lưu phần sửa tay còn lại.
 * Lưu đi qua `window.ctlt.phienBanLuu` (nguồn sua-tay / tu-luu); lưu xong phát `SU_KIEN_PB_MOI` để danh sách đọc lại.
 */
import { useEffect, useRef } from 'react';
import type { DuAn } from '../../shared/duAn';
import { dangKyTheoDoi, TheoDoiSuaTay } from './phienBanTay';

/** Sự kiện cửa sổ khi có phiên bản mới do sửa tay (detail: {mucId}). */
export const SU_KIEN_PB_MOI = 'ctlt-phien-ban-moi';

export function useSuaTayPhienBan(mucId: string, layDuAn: () => DuAn | null | undefined, duAn: DuAn | null) {
  const ref = useRef<TheoDoiSuaTay | null>(null);
  const lay = useRef(layDuAn);
  lay.current = layDuAn;
  useEffect(() => {
    const t = new TheoDoiSuaTay({
      duAn: () => lay.current(),
      luu: async (v) => {
        const r = await window.ctlt.phienBanLuu(mucId, v);
        if (r.ok && r.meta) window.dispatchEvent(new CustomEvent(SU_KIEN_PB_MOI, { detail: { mucId } }));
        return r;
      },
    });
    const d = lay.current();
    if (d) t.datGoc(d);
    ref.current = t;
    const bo = dangKyTheoDoi(mucId, t);
    const xa = () => { void t.dong(); };
    window.addEventListener('beforeunload', xa);
    return () => {
      window.removeEventListener('beforeunload', xa);
      bo();
      if (ref.current === t) ref.current = null;
      void t.dong();
    };
  }, [mucId]);
  useEffect(() => { if (duAn) ref.current?.datGoc(duAn); }, [duAn]);
  return ref;
}
