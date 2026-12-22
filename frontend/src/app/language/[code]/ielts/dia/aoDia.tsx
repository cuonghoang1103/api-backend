'use client';

/** Áo "tập lời kèm đĩa than" cho vỏ trang bài học chung (components/sach-hoc/vo). */
import dynamic from 'next/dynamic';
import type { Ao, VoBaiProps } from '@/components/sach-hoc/vo/kieu';
import VoBaiHoc from '@/components/sach-hoc/vo/VoBaiHoc';
import { BiaDia } from './BiaDia';
import { cachLuyen } from './cauLuyen';
import { tenDia } from './tenDia';
import s from './ao.module.css';

const LuyenDia = dynamic(() => import('./LuyenDia'));

const AO_DIA: Ao = {
  lop: s.ao,
  nhanVe: 'Về bàn đĩa',
  nhanNgay: 'Cả ngày',
  tenNgay: tenDia,
  Bia: ({ course, day }) => { const t = tenDia(course, day); return <span className={s.biaTo}><BiaDia i={day.n - 1} ten={t.ten} lang={t.lang} /></span>; },
  TrangTri: () => <span className={s.diaNho} />,
  luyen: cachLuyen,
  KhungLuyen: LuyenDia,
  tiengXong: 'mayBam',
};

export default function BaiDia(p: VoBaiProps) {
  return <VoBaiHoc {...p} ao={AO_DIA} />;
}
