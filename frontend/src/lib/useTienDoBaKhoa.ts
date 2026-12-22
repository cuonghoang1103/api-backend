'use client';

/** Hook của lib/tienDoBaKhoa.ts. Dữ liệu máy chủ đệm trong lần mở trang (1 phút): mở bảng nhiều lần không hỏi lại. */
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { languageApi } from '@/lib/language-api';
import { useAuthStore } from '@/store/authStore';
import type { LanguageCard } from '@/types/language';
import { baiTrenMay, demBai, type HangTienDo, type MaTieng } from './tienDoBaKhoa';

export type TienDoBaKhoa = {
  /** Bài đã học theo từng tiếng; null = chưa biết. */
  bai: Record<MaTieng, number> | null;
  /** Mọi ngôn ngữ máy chủ có (kèm thẻ đến hạn nếu đã đăng nhập); null = chưa tải xong. */
  tieng: LanguageCard[] | null;
  dangNhap: boolean;
  loi: boolean;
};

const GIU_MS = 60_000;
type Dem = { luc: number; nguoi: string; hang: Promise<HangTienDo[]>; tieng: Promise<LanguageCard[]> };
let dem: Dem | null = null;

function lay(nguoi: string, coTk: boolean): Dem {
  if (dem && dem.nguoi === nguoi && Date.now() - dem.luc < GIU_MS) return dem;
  dem = {
    luc: Date.now(), nguoi,
    hang: coTk ? api.get('/ielts/tien-do').then((r) => (r.data?.data?.items ?? []) as HangTienDo[]) : Promise.resolve([]),
    tieng: languageApi.list().then((r) => r.data.data ?? []),
  };
  const cua = dem;
  const bo = () => { if (dem === cua) dem = null; }; // hỏng thì lần sau hỏi lại
  dem.hang.catch(bo); dem.tieng.catch(bo);
  return dem;
}

/** `bat` = false: chưa cần (bảng chưa mở) ⇒ không gọi mạng. */
export function useTienDoBaKhoa(bat = true): TienDoBaKhoa {
  const user = useAuthStore((s) => s.user);
  const dangNhap = useAuthStore((s) => s.isAuthenticated);
  const [x, setX] = useState<Omit<TienDoBaKhoa, 'dangNhap'>>({ bai: null, tieng: null, loi: false });
  const nguoi = String(user?.id ?? 'khach');
  useEffect(() => {
    if (!bat) return;
    let con = true;
    const d = lay(nguoi, dangNhap);
    d.hang.then((h) => h, () => [] as HangTienDo[]).then((h) => { if (con) setX((c) => ({ ...c, bai: demBai(baiTrenMay, h) })); });
    d.tieng.then((t) => { if (con) setX((c) => ({ ...c, tieng: t, loi: false })); }, () => { if (con) setX((c) => ({ ...c, tieng: c.tieng ?? [], loi: true })); });
    return () => { con = false; };
  }, [bat, nguoi, dangNhap]);
  return { ...x, dangNhap };
}
