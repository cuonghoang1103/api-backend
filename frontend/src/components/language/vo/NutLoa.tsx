'use client';

/**
 * Nút loa của các khoá ngoại ngữ: luôn nằm cạnh nút Phong cách học. Bấm mở bảng ba mức Tắt / Nhỏ / Vừa, thêm tiếng nền nếu khoá có.
 * Gắn một dòng: <NutLoa lop={lop} thu="lenTau" nen={{ ma: 'trongToa', ten: …, mo: … }} />. Tiếng nào kêu lúc nào: lib/amThanhHoc.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume1, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from '@/context/LocaleContext';
import { chuanBi, datMuc, keu, nen as datNen, tuBatTieng, useDaKeu, useDangIm, useMuc, type Muc, type TenTieng } from '@/lib/amThanhHoc';
import s from './loa.module.css';

const CHU = {
  vi: { nut: 'Tiếng động', dau: 'Tiếng:', muc: { tat: 'Tắt', nho: 'Nhỏ', vua: 'Vừa' }, dong: 'Đóng', mo: 'Tự nhỏ lại khi có giọng đọc, im hẳn khi bạn thu âm hoặc làm bài có giờ. Nhớ trên máy này.', nhac: 'Có thể tắt tiếng ở đây', im: 'Đang im vì bạn làm bài có giờ.', bat: 'Vẫn bật tiếng' },
  en: { nut: 'Sound effects', dau: 'Sound:', muc: { tat: 'Off', nho: 'Low', vua: 'Medium' }, dong: 'Close', mo: 'Softer while a voice is playing, silent while you record or take a timed test. Saved on this device.', nhac: 'You can turn sound off here', im: 'Silent during your timed test.', bat: 'Turn on anyway' },
};
const HINH = { tat: VolumeX, nho: Volume1, vua: Volume2 };
const KHOA_NHAC = 'am-thanh-hoc:da-nhac', KHOA_NEN = 'am-thanh-hoc:nen:';
const doc = (k: string) => { try { return localStorage.getItem(k) === '1'; } catch { return false; } };
const ghi = (k: string, v: boolean) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch { /* chỉ giữ trong lần mở này */ } };

export type NenLoa = { ma: TenTieng; ten: { vi: string; en: string }; mo: { vi: string; en: string } };

export function NutLoa({ lop, thu, san, nen }: { /** Lớp nút của khung đang đứng. */ lop: string; /** Tiếng nghe thử khi chọn mức. */ thu: TenTieng; /** Các tiếng dựng sẵn. */ san?: readonly TenTieng[]; nen?: NenLoa }) {
  const nn = useTranslation().locale === 'vi' ? 'vi' : 'en', c = CHU[nn];
  const mucThat = useMuc(), im = useDangIm(), daKeu = useDaKeu();
  const [gan, setGan] = useState(false); // máy chủ không biết mức đã nhớ ⇒ vẽ biểu tượng sau khi gắn
  const muc: Muc = gan ? mucThat : 'nho';
  const [cho, setCho] = useState<{ phai: number; tren: number } | null>(null);
  const [nhac, setNhac] = useState<{ phai: number; tren: number } | null>(null);
  const [coNen, setCoNen] = useState(false);
  const nut = useRef<HTMLButtonElement>(null), bang = useRef<HTMLDivElement>(null);
  const viTri = useCallback((rong: number) => {
    const r = nut.current!.getBoundingClientRect(), w = document.documentElement.clientWidth;
    return { phai: Math.max(8, Math.min(w - r.right, w - rong - 8)), tren: Math.max(8, r.bottom + 8) };
  }, []);
  const dong = useCallback(() => { setCho(null); nut.current?.focus({ preventScroll: true }); }, []);
  const maNen = nen?.ma, dsSan = san?.join();

  useEffect(() => { setGan(true); if (maNen) setCoNen(doc(KHOA_NEN + maNen)); }, [maNen]);
  useEffect(() => { const h = setTimeout(() => chuanBi((dsSan ? dsSan.split(',') : []) as TenTieng[]), 400); return () => clearTimeout(h); }, [dsSan, mucThat]);

  /* Tiếng nền đã chọn từ lần trước: chờ cú chạm đầu tiên rồi mới lên. */
  const chayNen = gan && !!maNen && coNen && mucThat !== 'tat' && !im;
  useEffect(() => {
    if (!chayNen || !maNen) return;
    const bat = () => datNen(maNen);
    bat();
    window.addEventListener('pointerdown', bat); window.addEventListener('keydown', bat);
    return () => { window.removeEventListener('pointerdown', bat); window.removeEventListener('keydown', bat); datNen(null); };
  }, [chayNen, maNen]);

  /* Lần đầu có tiếng trên máy này: chỉ chỗ tắt, một lần duy nhất. */
  useEffect(() => {
    if (!daKeu || doc(KHOA_NHAC)) return;
    ghi(KHOA_NHAC, true);
    if (!nut.current?.offsetParent) return;
    setNhac(viTri(230));
  }, [daKeu, viTri]);
  const dangNhac = !!nhac;
  useEffect(() => {
    if (!dangNhac) return;
    const thoi = () => setNhac(null), h = setTimeout(thoi, 7000);
    window.addEventListener('scroll', thoi, { passive: true, capture: true });
    return () => { clearTimeout(h); window.removeEventListener('scroll', thoi, { capture: true }); };
  }, [dangNhac]);

  const dangMo = !!cho;
  useEffect(() => {
    if (!dangMo) return;
    bang.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true });
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') dong(); };
    const ngoai = (e: PointerEvent) => { const t = e.target as Node; if (!bang.current?.contains(t) && !nut.current?.contains(t)) setCho(null); };
    window.addEventListener('keydown', phim); window.addEventListener('pointerdown', ngoai);
    return () => { window.removeEventListener('keydown', phim); window.removeEventListener('pointerdown', ngoai); };
  }, [dangMo, dong]);
  const chon = (m: Muc) => { datMuc(m); if (m !== 'tat') keu(thu); };
  const Hinh = im ? VolumeX : HINH[muc];

  return (
    <>
      <button ref={nut} type="button" className={lop} aria-haspopup="dialog" aria-expanded={dangMo} aria-label={`${c.nut}: ${c.muc[muc]}`} title={c.nut} data-loa={muc} onClick={() => { setNhac(null); if (cho) dong(); else setCho(viTri(300)); }}>
        <Hinh size={18} aria-hidden /><span className={s.chu}><span className={s.dau}>{c.dau} </span>{c.muc[muc]}</span>
      </button>
      {nhac && !cho && createPortal(
        <button type="button" className={s.nhac} style={{ right: nhac.phai, top: nhac.tren }} data-im onClick={() => { setNhac(null); setCho(viTri(300)); }}>{c.nhac}</button>, document.body,
      )}
      {gan && createPortal(<span className="sr-only" role="status">{nhac ? c.nhac : ''}</span>, document.body)}
      {cho && createPortal(
        <div ref={bang} role="dialog" aria-label={c.nut} className={s.bang} style={{ right: cho.phai, top: cho.tren }} data-im>
          <header><h2>{c.nut}</h2><button type="button" onClick={dong}>{c.dong}</button></header>
          {im && <p className={s.im}>{c.im} <button type="button" onClick={tuBatTieng}>{c.bat}</button></p>}
          <div role="radiogroup" aria-label={c.nut} className={s.muc}>
            {(['tat', 'nho', 'vua'] as const).map((m, i, ds) => (
              <button
                key={m} type="button" role="radio" aria-checked={m === muc} tabIndex={m === muc ? 0 : -1} onClick={() => chon(m)}
                onKeyDown={(e) => {
                  const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? 2 : 0;
                  if (!d) return;
                  e.preventDefault(); chon(ds[(i + d) % 3]); (e.currentTarget.parentElement!.children[(i + d) % 3] as HTMLElement).focus();
                }}
              >{c.muc[m]}</button>
            ))}
          </div>
          {nen && (
            <label className={s.nen}>
              <input type="checkbox" checked={coNen} disabled={muc === 'tat'} onChange={(e) => { setCoNen(e.target.checked); ghi(KHOA_NEN + nen.ma, e.target.checked); }} />
              <span><b>{nen.ten[nn]}</b><small>{nen.mo[nn]}</small></span>
            </label>
          )}
          <p>{c.mo}</p>
        </div>, document.body,
      )}
    </>
  );
}
