'use client';

/** Áo "tập lời kèm đĩa than" cho vỏ trang bài học chung (components/sach-hoc/vo). */
import dynamic from 'next/dynamic';
import type { Ao, VoBaiProps } from '@/components/sach-hoc/vo/kieu';
import VoBaiHoc from '@/components/sach-hoc/vo/VoBaiHoc';
import { BiaDia } from './BiaDia';
import { cachLuyen } from './cauLuyen';
import { tenDia } from './tenDia';
import { useTranslation } from '@/context/LocaleContext';
import { CHU, type Lg } from './chu';
import s from './ao.module.css';

const LuyenDia = dynamic(() => import('./LuyenDia'));

const taoAo = (lg: Lg): Ao => ({
  lop: s.ao,
  nhanVe: CHU[lg].veBan,
  nhanNgay: CHU[lg].caNgay,
  // Tên đĩa đã là tiếng Anh ⇒ dòng nghĩa tiếng Việt chỉ hiện ở bản tiếng Việt.
  tenNgay: (course, day) => (lg === 'en' ? { ...tenDia(course, day), nghia: undefined } : tenDia(course, day)),
  Bia: ({ course, day }) => { const t = tenDia(course, day); return <span className={s.biaTo}><BiaDia i={day.n - 1} ten={t.ten} lang={t.lang} /></span>; },
  TrangTri: () => <span className={s.diaNho} />,
  luyen: (lessons) => cachLuyen(lessons, lg),
  KhungLuyen: LuyenDia,
  tiengXong: 'mayBam',
});
/** Dựng sẵn cả hai: component trong áo giữ nguyên danh tính giữa các lần vẽ. */
const AO_DIA = { vi: taoAo('vi'), en: taoAo('en') };

export default function BaiDia(p: VoBaiProps) {
  return <VoBaiHoc {...p} ao={AO_DIA[useTranslation().locale]} />;
}
