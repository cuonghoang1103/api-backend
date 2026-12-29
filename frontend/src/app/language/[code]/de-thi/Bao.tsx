'use client';
/** Báo không tải được, kèm nút thử lại và lối về. */
import Link from 'next/link';
import { useChu } from '@/app/language/chu/chung';
import type { Tieng } from '@/app/language/chu/so';
import { CHU_THI } from './chu';
import type { NnThi } from './kieu';
import s from './deThi.module.css';

export function Bao({ chu, nn, onLai, oDanhSach }: { chu: string; nn: NnThi; onLai?: () => void; oDanhSach?: boolean }) {
  const tx = useChu(CHU_THI);
  return (
    <div className={s.gioiThieu} role="alert">
      <p className={s.dan}>{chu}</p>
      <div className={s.hang}>
        {onLai && <button type="button" className={s.nutChinh} onClick={onLai}>{tx.thuLai}</button>}
        {!oDanhSach && <Link className={s.nutPhu} href={`/language/${nn}/de-thi`}>{tx.veDanhSach}</Link>}
      </div>
    </div>
  );
}
/** "Thứ Hai, 5/1": lúc lượt thi miễn phí của tuần mở lại, theo giờ Việt Nam. */
export const ngayMo = (luc: string, nn: Tieng) => new Date(luc).toLocaleDateString(nn === 'vi' ? 'vi-VN' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' });
