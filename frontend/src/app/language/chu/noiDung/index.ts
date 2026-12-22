'use client';
/**
 * Tên và mô tả máy chủ trả bằng tiếng Việt mà bản tiếng Anh dài (podcast, bộ từ theo môn, ngữ pháp…): mỗi nhóm trang một bảng, chỉ tải
 * khi giao diện là EN nên người dùng tiếng Việt không phải tải thêm gì. Chưa tải xong, hoặc câu chưa có trong bảng ⇒ hiện bản gốc.
 */
import { useCallback, useEffect, useState } from 'react';
import { useTieng } from '../chung';
import { tenNoiDung } from '../tenNoiDung';

type Bang = Readonly<Record<string, string>>;
const KHO = {
  podcast: () => import('./podcast'),
  chuyenNganh: () => import('./chuyenNganh'),
  nhomNghe: () => import('./nhomNghe'),
  nguPhap: () => import('./nguPhap'),
  hoiThoai: () => import('./hoiThoai'),
  chuCai: () => import('./chuCai'),
} satisfies Record<string, () => Promise<{ BANG: Bang }>>;
export type TenKho = keyof typeof KHO;
const daTai: Partial<Record<TenKho, Bang>> = {};

/** `const nd = useNoiDung('podcast')` ⇒ `nd(t.moTa)`. Giao diện VI trả nguyên câu. */
export function useNoiDung(kho: TenKho): (s: string) => string {
  const nt = useTieng();
  const [bang, setBang] = useState<Bang | undefined>(() => daTai[kho]);
  useEffect(() => {
    if (nt === 'vi' || bang) return;
    let bo = false;
    KHO[kho]().then((m) => { daTai[kho] = m.BANG; if (!bo) setBang(m.BANG); }).catch(() => { /* mất mạng: giữ bản gốc */ });
    return () => { bo = true; };
  }, [nt, kho, bang]);
  return useCallback((s: string) => tenNoiDung(s, nt, bang), [nt, bang]);
}
