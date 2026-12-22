'use client';

/** Phần luyện của tủ chữ, mở ngay trong trang bài: Bốc chữ rồi viết · Cân thanh điệu. */
import { useEffect } from 'react';
import { stopAudio } from '@/components/sach-hoc/audio';
import type { KhungLuyenProps } from '@/components/sach-hoc/vo/kieu';
import { BocChu } from './BocChu';
import { CanThanh } from './CanThanh';
import { chuBoc } from './chuTu';
import s from './luyen.module.css';

export default function LuyenTu({ ma, lessons, onDoi, onVe, tiep }: KhungLuyenProps) {
  useEffect(() => () => stopAudio(), []);
  const coBoc = chuBoc(lessons).length > 0;
  /** Nút khi luyện hết lượt: sang phần kế của bài, không còn thì về trang đang học. */
  const xong = tiep ?? { ten: 'Xong, về bài học', mo: onVe };
  return (
    <section className={s.luyen} aria-label="Phần luyện">
      <div className={s.dau}>
        <button type="button" className={s.the} onClick={onVe}>Về bài học</button>
        {coBoc && <button type="button" className={s.the} aria-pressed={ma === 'boc'} onClick={() => { stopAudio(); onDoi('boc'); }}>Bốc chữ</button>}
        <button type="button" className={s.the} aria-pressed={ma === 'can'} onClick={() => { stopAudio(); onDoi('can'); }}>Cân thanh điệu</button>
      </div>
      {ma === 'boc' ? <BocChu lessons={lessons} xong={xong} /> : <CanThanh xong={xong} />}
    </section>
  );
}
