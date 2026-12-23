'use client';
/**
 * Lớp mùa ngoài mùa đông (24/12/2026): mỗi chủ đề là MỘT cảnh nhỏ có chuyện, đứng ở một khoảng trống của trang (timSan.ts), không phủ trang, không có gì
 * rơi hay đọng. Thêm chủ đề = thêm một dòng ở `CANH` và bật tên nó trong lib/chuDeMua/leHoi.ts › DA_CO_CANH.
 */
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/context/LocaleContext';
import { usePreferencesStore } from '@/store/preferencesStore';
import type { Le, Mua } from '@/lib/chuDeMua/logic';
import SanKhau from './SanKhau';
import { CO_NAM_MOI, CO_TET } from './coCanh';
import type { CoCanh } from './timSan';

export interface CanhProps { bo: number; chay: boolean; en: boolean; yen: boolean }
const CANH: Partial<Record<Le | Mua, { co: readonly CoCanh[]; /** cảnh có CuongMini ⇒ nút ở góc nhường */ mini: boolean; Ve: ComponentType<CanhProps> }>> = {
  namMoi: { co: CO_NAM_MOI, mini: false, Ve: dynamic(() => import('./CanhNamMoi'), { ssr: false }) },
  tet: { co: CO_TET, mini: true, Ve: dynamic(() => import('./CanhTet'), { ssr: false }) },
};
export default function LopCanh({ mua, le, yen }: { mua: Mua; le: Le | null; yen: boolean }) {
  const duong = usePathname() || '/', en = useTranslation().locale !== 'vi', an = usePreferencesStore((x) => x.hienTroLy) === false, c = CANH[le ?? mua];
  if (!c || (an && c.mini)) return null; const { Ve } = c;
  return <SanKhau duong={duong} co={c.co} mini={c.mini} ve={({ bo, chay }) => <Ve bo={bo} chay={chay} en={en} yen={yen} />} />;
}
