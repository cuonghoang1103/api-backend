'use client';

/**
 * Nút loa của các khoá ngoại ngữ: luôn nằm cạnh nút Phong cách học, bấm là tắt / bật ngay. Chỉnh to nhỏ và tiếng nền ở mục Âm thanh
 * trong ngăn Công cụ (MucAmThanh), hai chỗ chung một cài đặt. Tiếng nào kêu lúc nào: lib/amThanhHoc.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume1, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from '@/context/LocaleContext';
import { chuanBi, datCaiDat, keu, nen as datNen, tuBatTieng, useCaiDat, useDaKeu, useDangIm, type TenTieng } from '@/lib/amThanhHoc';
import s from './loa.module.css';

const CHU = {
  vi: { nut: 'Tiếng động', dau: 'Tiếng:', bat: 'Bật', tat: 'Tắt', nhac: 'Có thể tắt tiếng ở đây. Chỉnh to nhỏ trong Công cụ.', im: 'Đang im vì bạn làm bài có giờ. Bấm để vẫn bật tiếng.' },
  en: { nut: 'Sound effects', dau: 'Sound:', bat: 'On', tat: 'Off', nhac: 'Turn sound off here. Adjust the volume in Tools.', im: 'Silent during your timed test. Press to turn on anyway.' },
};
const KHOA_NHAC = 'am-thanh-hoc:da-nhac';

export function NutLoa({ lop, thu, san, nen }: { /** Lớp nút của khung đang đứng. */ lop: string; /** Tiếng nghe thử khi bật lại. */ thu: TenTieng; /** Các tiếng dựng sẵn. */ san?: readonly TenTieng[]; /** Tiếng nền của khoá, chạy khi người học kéo mức nền lên. */ nen?: TenTieng }) {
  const c = CHU[useTranslation().locale === 'vi' ? 'vi' : 'en'];
  const cd = useCaiDat(), im = useDangIm(), daKeu = useDaKeu();
  const [gan, setGan] = useState(false); // máy chủ không biết cài đặt đã nhớ ⇒ vẽ biểu tượng sau khi gắn
  const [nhac, setNhac] = useState<{ phai: number; tren: number } | null>(null);
  const nut = useRef<HTMLButtonElement>(null);
  const co = !gan || (cd.bat && cd.to > 0), dsSan = san?.join();
  const chayNen = gan && cd.bat && !im && !!nen && (cd.nen[nen] ?? 0) > 0;

  useEffect(() => setGan(true), []);
  useEffect(() => {
    if (!co) return;
    const h = setTimeout(() => chuanBi((dsSan ? dsSan.split(',') : []) as TenTieng[]), 400);
    return () => clearTimeout(h);
  }, [dsSan, co]);

  /* Tiếng nền đã chọn từ lần trước: chờ cú chạm đầu tiên rồi mới lên. */
  useEffect(() => {
    if (!chayNen || !nen) return;
    const bat = () => datNen(nen);
    bat();
    window.addEventListener('pointerdown', bat); window.addEventListener('keydown', bat);
    return () => { window.removeEventListener('pointerdown', bat); window.removeEventListener('keydown', bat); datNen(null); };
  }, [chayNen, nen]);

  /* Lần đầu có tiếng trên máy này: chỉ chỗ tắt, một lần duy nhất. */
  useEffect(() => {
    if (!daKeu || !nut.current?.offsetParent) return;
    try { if (localStorage.getItem(KHOA_NHAC)) return; localStorage.setItem(KHOA_NHAC, '1'); } catch { return; }
    const r = nut.current.getBoundingClientRect(), w = document.documentElement.clientWidth;
    setNhac({ phai: Math.max(8, Math.min(w - r.right, w - 288)), tren: Math.max(8, r.bottom + 8) });
  }, [daKeu]);
  useEffect(() => {
    if (!nhac) return;
    const thoi = () => setNhac(null), h = setTimeout(thoi, 8000);
    window.addEventListener('scroll', thoi, { passive: true, capture: true });
    return () => { clearTimeout(h); window.removeEventListener('scroll', thoi, { capture: true }); };
  }, [nhac]);

  const bam = () => {
    setNhac(null);
    if (co && im) tuBatTieng();
    else datCaiDat({ bat: !co });
    if (!co || im) keu(thu);
  };
  const keuDuoc = co && !im, Hinh = !keuDuoc ? VolumeX : cd.to < 40 ? Volume1 : Volume2;
  return (
    <>
      <button ref={nut} type="button" className={lop} aria-pressed={keuDuoc} aria-label={c.nut} title={co && im ? c.im : c.nut} data-loa={keuDuoc ? 'bat' : 'tat'} data-im onClick={bam}>
        <Hinh size={18} aria-hidden /><span className={s.chu}><span className={s.dau}>{c.dau} </span>{keuDuoc ? c.bat : c.tat}</span>
      </button>
      {nhac && createPortal(<button type="button" className={s.nhac} style={{ right: nhac.phai, top: nhac.tren }} data-im onClick={() => setNhac(null)}>{c.nhac}</button>, document.body)}
      {gan && createPortal(<span className="sr-only" role="status">{nhac ? c.nhac : ''}</span>, document.body)}
    </>
  );
}
