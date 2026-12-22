'use client';

/** Áo "sách khâu chỉ" cho vỏ trang bài học chung (components/sach-hoc/vo). */
import dynamic from 'next/dynamic';
import type { Ao, VoBaiProps } from '@/components/sach-hoc/vo/kieu';
import VoBaiHoc from '@/components/sach-hoc/vo/VoBaiHoc';
import { chuBoc, hanPhan, nganCua, soHan, tenPhan } from './chuTu';
import s from './ao.module.css';
import { useNgonNgu } from '@/components/sach-hoc/chu/nen';
import { CHU, type ChuTuDien } from './chu';

const LuyenTu = dynamic(() => import('./LuyenTu'));

const dungAo = (cx: ChuTuDien): Ao => ({
  lop: s.ao,
  nhanVe: cx.veTu,
  nhanNgay: cx.caBai,
  tenNgay: (c, d) => ({ ten: nganCua(c, d).ten }),
  tenPhan: (c, l) => tenPhan(c, l, cx.phanBai0),
  hanPhan,
  hoiOMucLuc: true,
  Bia: ({ course, day }) => <span className={s.khoiTo} lang="zh"><span>{nganCua(course, day).chu}</span></span>,
  TrangTri: ({ course, day }) => {
    if (day.n === 0) return <span className={s.ky}><span lang="zh">百字柜 开始</span><span><b>{cx.moDau}</b>{cx.moDauMo}</span></span>;
    const n = nganCua(course, day);
    return (
      <span className={s.ky}>
        <span lang="zh">{n.so ? `第${soHan(n.so)}课` : '拼音'} {n.so ? n.cau : ''}</span>
        <span><b>{cx.bai(n.so)}</b>{n.ten}</span>
      </span>
    );
  },
  luyen: (lessons) => (!lessons.some((l) => /^b\d+-/.test(l.id)) ? [] : [
    ...(chuBoc(lessons).length ? [{ ma: 'boc', ten: cx.bocTen, mo: cx.bocMo }] : []),
    { ma: 'can', ten: cx.canTen, mo: cx.canMo },
  ]),
  KhungLuyen: LuyenTu,
  tiengXong: 'chieng',
});
const AO = { vi: dungAo(CHU.vi), en: dungAo(CHU.en) };

export default function BaiTu(p: VoBaiProps) {
  return <VoBaiHoc {...p} ao={AO[useNgonNgu()]} />;
}
