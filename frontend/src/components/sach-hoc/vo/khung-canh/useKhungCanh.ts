'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { MAC_DINH, canhLuc, docLuaChon, khoaCanh, type Buoi, type ChonCanh, type LuaChon, type MaCanh } from './khungCanh';

const DOI = 'sachhoc:khung-canh';

export type KhungCanhDangDung = {
  chon: ChonCanh; hieuUng: boolean;
  /** null = chưa đọc lựa chọn (lần vẽ ở máy chủ): chỉ có mặt bàn trơn. */
  canh: MaCanh | null; buoi: Buoi | undefined;
  doi: (x: Partial<LuaChon>) => void;
};

/** Lựa chọn khung cảnh của người đang dùng, nhớ trên máy này. Cảnh theo giờ thật tự đổi khi sang buổi khác. */
export function useKhungCanh(): KhungCanhDangDung {
  const nguoi = useAuthStore((s) => s.user?.id ?? null);
  const [lc, setLc] = useState<LuaChon>(MAC_DINH);
  const [luc, setLuc] = useState<Date | null>(null);
  useEffect(() => {
    const doc = () => { try { setLc(docLuaChon(localStorage.getItem(khoaCanh(nguoi)) ?? localStorage.getItem(khoaCanh(null)))); } catch { /* trình duyệt chặn bộ nhớ */ } };
    doc(); setLuc(new Date());
    const dong = setInterval(() => setLuc(new Date()), 5 * 60_000);
    window.addEventListener('storage', doc); window.addEventListener(DOI, doc);
    return () => { clearInterval(dong); window.removeEventListener('storage', doc); window.removeEventListener(DOI, doc); };
  }, [nguoi]);
  const doi = useCallback((x: Partial<LuaChon>) => setLc((cu) => {
    const moi = { ...cu, ...x };
    try { localStorage.setItem(khoaCanh(nguoi), JSON.stringify(moi)); } catch { /* chỉ giữ trong lần mở này */ }
    return moi;
  }), [nguoi]);
  const c = luc ? canhLuc(lc.canh, luc) : null;
  const canh = c?.canh ?? null, buoi = c?.buoi;
  return useMemo(() => ({ chon: lc.canh, hieuUng: lc.hieuUng, canh, buoi, doi }), [lc, canh, buoi, doi]);
}
