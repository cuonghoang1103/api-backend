'use client';

/**
 * Lời CuongMini: câu đang nói là chính. Tiếng Nhật có furigana trên đầu chữ và romaji, tiếng Trung có pinyin; dưới cùng là nghĩa theo ngôn ngữ của web
 * (câu tiếng Anh khi web ở EN thì không cần nghĩa). Kèm nút loa và nút mở khung hỏi.
 */
import { MessageCircle, Volume2, VolumeX } from 'lucide-react';
import { tachDoc, type CauNoi } from './cauNoi';
import s from './linhVatSanh.module.css';

export function LoiCuongMini({ cau, nn, tat, coNhac = false, onLoa, onHoi, ben = 'phai' }: { cau: CauNoi | null; nn: 'vi' | 'en'; tat: boolean; /** trang đang phát nhạc: robot chỉ hiện chữ */ coNhac?: boolean; onLoa: () => void; onHoi: () => void; /** bong bóng nằm bên nào của robot */ ben?: 'trai' | 'phai' }) {
  const vi = nn === 'vi'; const tenLoa = vi ? (tat ? 'Bật tiếng CuongMini' : 'Tắt tiếng CuongMini') : tat ? 'Turn CuongMini’s voice on' : 'Turn CuongMini’s voice off';
  return (
    <div className={s.loi} data-ben={ben} data-tranh-mua data-cm-sanh>
      <p role="status">{cau && <><span key={cau.id} className={s.cau} lang={cau.tieng === 'zh' ? 'zh-CN' : cau.tieng}>{tachDoc(cau.chu).map(([x, doc], i) => (doc ? <ruby key={i}>{x}<rt>{doc}</rt></ruby> : x))}</span>{cau.latin && <span className={s.latin} lang={cau.tieng === 'ja' ? 'ja-Latn' : 'zh-Latn'}>{cau.latin}</span>}{(vi || cau.tieng !== 'en') && <span className={s.nghia}>{vi ? cau.vi : cau.en}</span>}</>}</p>
      <div className={s.nutLoi} data-tat={tat || undefined}>
        <button type="button" onClick={onLoa} aria-pressed={!tat} aria-label={tenLoa} title={tenLoa} data-tat={tat || undefined}>{tat ? <><VolumeX size={18} aria-hidden /><span className={s.rong}>{vi ? 'Đang tắt tiếng, chạm để bật' : 'Sound is off. Tap to turn it on'}</span><span className={s.hep}>{vi ? 'Chạm để bật tiếng' : 'Tap for sound'}</span></> : <Volume2 size={18} aria-hidden />}</button>
        <button type="button" onClick={onHoi} aria-label={vi ? 'Hỏi CuongMini' : 'Ask CuongMini'}><MessageCircle size={17} aria-hidden /><span>{vi ? 'Hỏi CuongMini' : 'Ask CuongMini'}</span></button>
      </div>
      {!tat && coNhac && <p className={s.vuongNhac}>{vi ? 'Đang có nhạc nên mình chỉ hiện chữ.' : 'Music is playing, so I only show the words.'}</p>}
    </div>
  );
}
