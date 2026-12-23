'use client';

/** Lời CuongMini: câu tiếng Anh là chính, nghĩa tiếng Việt nhỏ ở dưới khi web đang ở VI. Kèm nút loa và nút mở khung hỏi. */
import { MessageCircle, Volume2, VolumeX } from 'lucide-react';
import type { CauNoi } from './cauNoi';
import s from './linhVatSanh.module.css';

export function LoiCuongMini({ cau, nn, tat, onLoa, onHoi, ben = 'phai' }: { cau: CauNoi | null; nn: 'vi' | 'en'; tat: boolean; onLoa: () => void; onHoi: () => void; /** bong bóng nằm bên nào của robot */ ben?: 'trai' | 'phai' }) {
  const vi = nn === 'vi'; const tenLoa = vi ? (tat ? 'Bật tiếng CuongMini' : 'Tắt tiếng CuongMini') : tat ? 'Turn CuongMini’s voice on' : 'Turn CuongMini’s voice off';
  return (
    <div className={s.loi} data-ben={ben} data-tranh-mua data-cm-sanh>
      <p role="status">{cau && <><span key={cau.id} className={s.cau} lang="en">{cau.en}</span>{vi && <span className={s.nghia}>{cau.vi}</span>}</>}</p>
      <div className={s.nutLoi}>
        <button type="button" onClick={onLoa} aria-pressed={!tat} aria-label={tenLoa} title={tenLoa}>{tat ? <VolumeX size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />}</button>
        <button type="button" onClick={onHoi}><MessageCircle size={17} aria-hidden />{vi ? 'Hỏi CuongMini' : 'Ask CuongMini'}</button>
      </div>
    </div>
  );
}
