'use client';

/** Áo "sách khâu chỉ" cho vỏ trang bài học chung (components/sach-hoc/vo). */
import dynamic from 'next/dynamic';
import type { Ao, VoBaiProps } from '@/components/sach-hoc/vo/kieu';
import VoBaiHoc from '@/components/sach-hoc/vo/VoBaiHoc';
import { chuBoc, hanPhan, nganCua, soHan, tenPhan } from './chuTu';
import s from './ao.module.css';

const LuyenTu = dynamic(() => import('./LuyenTu'));

const AO_TU: Ao = {
  lop: s.ao,
  nhanVe: 'Về tủ chữ',
  nhanNgay: 'Cả bài',
  tenNgay: (c, d) => ({ ten: nganCua(c, d).ten }),
  tenPhan,
  hanPhan,
  hoiOMucLuc: true,
  Bia: ({ course, day }) => <span className={s.khoiTo} lang="zh"><span>{nganCua(course, day).chu}</span></span>,
  TrangTri: ({ course, day }) => {
    if (day.n === 0) return <span className={s.ky}><span lang="zh">百字柜 开始</span><span><b>Mở đầu</b>Khoá này dạy gì, đi theo đường nào.</span></span>;
    const n = nganCua(course, day);
    return (
      <span className={s.ky}>
        <span lang="zh">{n.so ? `第${soHan(n.so)}课` : '拼音'} {n.so ? n.cau : ''}</span>
        <span><b>Bài {n.so}</b>{n.ten}</span>
      </span>
    );
  },
  luyen: (lessons) => (!lessons.some((l) => /^b\d+-/.test(l.id)) ? [] : [
    ...(chuBoc(lessons).length ? [{ ma: 'boc', ten: 'Bốc chữ, cầm bút viết', mo: 'Ghép hai khối gỗ thành chữ rồi viết đúng thứ tự nét.' }] : []),
    { ma: 'can', ten: 'Cân thanh điệu', mo: 'Nghe người bản xứ, đặt đúng quả cân cho từng thanh.' },
  ]),
  KhungLuyen: LuyenTu,
  tiengXong: 'chieng',
};

export default function BaiTu(p: VoBaiProps) {
  return <VoBaiHoc {...p} ao={AO_TU} />;
}
