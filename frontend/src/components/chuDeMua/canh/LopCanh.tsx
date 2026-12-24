'use client';
/**
 * Lớp mùa ngoài mùa đông (24/12/2026): mỗi chủ đề là MỘT cảnh nhỏ có chuyện, đứng ở một khoảng trống của trang (timSan.ts), không phủ trang, không có gì
 * rơi hay đọng. Thêm chủ đề = thêm một dòng ở `CANH` và bật tên nó trong lib/chuDeMua/leHoi.ts › DA_CO_CANH.
 */
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from 'react';
import { usePathname } from 'next/navigation';
import { boCho, khiNgungCuon } from '@/components/cuongmini/giacQuan';
import { docMuc, ngheMuc } from '@/components/cuongmini/mucMay';
import { useTranslation } from '@/context/LocaleContext';
import { usePreferencesStore } from '@/store/preferencesStore';
import type { Le, Mua } from '@/lib/chuDeMua/logic';
import SanKhau from './SanKhau';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import { CO_GIAO_THUA, CO_NAM_MOI, CO_TET, CO_XUAN } from './coCanh';
import { laDemGiaoThua } from './lichNamMoi';
import type { CoCanh } from './timSan';

export interface CanhProps { bo: number; chay: boolean; en: boolean; yen: boolean }
const CANH: Partial<Record<Le | Mua, { co: readonly CoCanh[]; /** cảnh có CuongMini ⇒ nút ở góc nhường */ mini: boolean; Ve: ComponentType<CanhProps> }>> = {
  namMoi: { co: CO_NAM_MOI, mini: true, Ve: dynamic(() => import('./CanhNamMoi'), { ssr: false }) },
  xuan: { co: CO_XUAN, mini: true, Ve: dynamic(() => import('./CanhXuan'), { ssr: false }) },
  tet: { co: CO_TET, mini: true, Ve: dynamic(() => import('./CanhTet'), { ssr: false }) },
};
/** Trang có CuongMini riêng đang đi lại, nói chuyện (sảnh ngoại ngữ) thì không dựng cảnh có CuongMini thứ hai. */
const CO_MINI_RIENG = /^\/language\/?$/;
export default function LopCanh({ mua, le, yen }: { mua: Mua; le: Le | null; yen: boolean }) {
  const duong = usePathname() || '/', en = useTranslation().locale !== 'vi', an = usePreferencesStore((x) => x.hienTroLy) === false, nghi = useNutNoiStore((x) => x.manDay > 0), c = CANH[le ?? mua], muc = useSyncExternalStore(ngheMuc, docMuc, () => 'du' as const), [nhe, setNhe] = useState(() => docMuc() === 'nhe'), chu = useRef({});
  // Mức Nhẹ (người dùng chọn, hoặc máy chậm tự về): một khung hình đứng yên, vẫn bấm được. Đang cuộn thì đợi ngừng cuộn mới đổi.
  useEffect(() => { const c1 = chu.current; khiNgungCuon(c1, () => setNhe(muc === 'nhe')); return () => boCho(c1); }, [muc]);
  if (!c || nghi || (an && c.mini) || (c.mini && CO_MINI_RIENG.test(duong))) return null; const { Ve } = c;
  return <SanKhau duong={duong} co={le === 'namMoi' && laDemGiaoThua(new Date()) ? CO_GIAO_THUA : c.co} mini={c.mini} ve={({ bo, chay }) => <Ve bo={bo} chay={chay} en={en} yen={yen || nhe} />} />;
}
