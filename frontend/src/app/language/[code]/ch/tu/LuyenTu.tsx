'use client';

/** Phần luyện của tủ chữ, mở ngay trong trang bài: Bốc chữ rồi viết · Cân thanh điệu. */
import { useEffect } from 'react';
import { stopAudio } from '@/components/sach-hoc/audio';
import type { KhungLuyenProps } from '@/components/sach-hoc/vo/kieu';
import { BocChu } from './BocChu';
import { CanThanh } from './CanThanh';
import { chuBoc } from './chuTu';
import s from './luyen.module.css';
import { useChuTuDien } from './useChuTuDien';

export default function LuyenTu({ ma, lessons, onDoi, onVe, tiep }: KhungLuyenProps) {
  const cx = useChuTuDien();
  useEffect(() => () => stopAudio(), []);
  const coBoc = chuBoc(lessons).length > 0;
  /** Nút khi luyện hết lượt: sang phần kế của bài, không còn thì về trang đang học. */
  const xong = tiep ?? { ten: cx.xongVe, mo: onVe };
  return (
    <section className={s.luyen} aria-label={cx.phanLuyen}>
      <div className={s.dau}>
        <button type="button" className={s.the} onClick={onVe}>{cx.veBai}</button>
        {coBoc && <button type="button" className={s.the} aria-pressed={ma === 'boc'} onClick={() => { stopAudio(); onDoi('boc'); }}>{cx.bocChu}</button>}
        <button type="button" className={s.the} aria-pressed={ma === 'can'} onClick={() => { stopAudio(); onDoi('can'); }}>{cx.canTen}</button>
      </div>
      {ma === 'boc' ? <BocChu lessons={lessons} xong={xong} /> : <CanThanh xong={xong} />}
    </section>
  );
}
