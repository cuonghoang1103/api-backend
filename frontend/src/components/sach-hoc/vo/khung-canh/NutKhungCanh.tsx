'use client';

/** Nút "Khung cảnh" + bảng chọn: chín cảnh, tắt/bật hiệu ứng, âm nền. Bảng vẽ ở <body> để không bị khung bài cắt hay phủ tối. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { batAmNen, tatAmNen, toAmNen } from './amNen';
import { useTranslation } from '@/context/LocaleContext';
import { DS_CANH, type AmNen, type ChonCanh } from './khungCanh';
import type { KhungCanhDangDung } from './useKhungCanh';
import s from './khungCanh.module.css';

const AM: AmNen[] = ['tat', 'mua', 'song', 'gio'];
const CHU = {
  vi: { ten: 'Khung cảnh', chon: 'Chọn khung cảnh học', dong: 'Đóng', hieuUng: 'Hiệu ứng nhẹ', hieuUngMo: 'Tuyết, lá, mưa ở quanh tờ giấy. Tự dừng khi bạn gõ bài hoặc nghe.', am: 'Âm nền', doTo: 'Độ to', amMo: 'Tự nhỏ lại khi có giọng đọc. Mỗi lần mở trang đều bắt đầu ở Tắt.', cacAm: { tat: 'Tắt', mua: 'Mưa', song: 'Sóng biển', gio: 'Gió rừng' } },
  en: { ten: 'Scenery', chon: 'Choose a study scene', dong: 'Close', hieuUng: 'Light effects', hieuUngMo: 'Snow, leaves and rain around the page. They pause while you type or listen.', am: 'Background sound', doTo: 'Volume', amMo: 'Gets quieter when a voice plays. Always starts off.', cacAm: { tat: 'Off', mua: 'Rain', song: 'Waves', gio: 'Wind' } },
};
/** Tên cảnh tiếng Anh; tiếng Việt ở DS_CANH. */
const CANH_EN: Record<ChonCanh, [string, string]> = {
  'tu-dong': ['Real time', 'Follows the hour and season in Vietnam'], xuan: ['Spring', 'Peach blossom, soft sun'], ha: ['Summer', 'Slanting sun, leaf shade'], thu: ['Autumn', 'Maple leaves, warm wood'], dong: ['Winter', 'Light snow, pine'],
  'mua-dem': ['Rainy night', 'A window and distant lights'], bien: ['Sunrise at sea', 'Pink sky, calm water'], rung: ['Early forest', 'Mist and sunbeams'], 'giay-tron': ['Plain paper', 'No decoration, lightest'],
};

export function NutKhungCanh({ kc, lop }: { kc: KhungCanhDangDung; lop: string }) {
  const en = useTranslation().locale !== 'vi', w = CHU[en ? 'en' : 'vi'];
  const [cho, setCho] = useState<{ phai: number; tren: number } | null>(null);
  const [am, setAm] = useState<AmNen>('tat');
  const [to, setTo] = useState(50);
  const nut = useRef<HTMLButtonElement>(null);
  const bang = useRef<HTMLDivElement>(null);
  const dong = useCallback(() => { setCho(null); nut.current?.focus({ preventScroll: true }); }, []);
  const mo = () => {
    if (cho) { dong(); return; }
    const r = nut.current!.getBoundingClientRect(), rong = document.documentElement.clientWidth;
    setCho({ phai: Math.max(8, Math.min(rong - r.right, rong - 372)), tren: Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 420)) });
  };
  useEffect(() => () => tatAmNen(), []);
  const dangMo = !!cho;
  useEffect(() => {
    if (!dangMo) return;
    bang.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true });
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') dong(); };
    const ngoai = (e: PointerEvent) => { const t = e.target as Node; if (!bang.current?.contains(t) && !nut.current?.contains(t)) setCho(null); };
    window.addEventListener('keydown', phim); window.addEventListener('pointerdown', ngoai);
    return () => { window.removeEventListener('keydown', phim); window.removeEventListener('pointerdown', ngoai); };
  }, [dangMo, dong]);
  const muiTen = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const k = (i + d + DS_CANH.length) % DS_CANH.length;
    kc.doi({ canh: DS_CANH[k].ma });
    bang.current?.querySelectorAll<HTMLElement>('[role="radio"]')[k]?.focus();
  };

  return (
    <>
      <button ref={nut} type="button" className={lop} aria-haspopup="dialog" aria-expanded={dangMo} onClick={mo}>{w.ten}</button>
      {cho && createPortal(
        <div ref={bang} role="dialog" aria-label={w.chon} className={s.bang} style={{ right: cho.phai, top: cho.tren }}>
          <header><h2>{w.ten}</h2><button type="button" onClick={dong}>{w.dong}</button></header>
          <div role="radiogroup" aria-label={w.ten} className={s.luoi}>
            {DS_CANH.map((c, i) => (
              <button key={c.ma} type="button" role="radio" aria-checked={kc.chon === c.ma} tabIndex={kc.chon === c.ma ? 0 : -1} onKeyDown={(e) => muiTen(e, i)} onClick={() => kc.doi({ canh: c.ma })}>
                <i style={{ background: c.mau }} /><span><b>{en ? CANH_EN[c.ma][0] : c.ten}</b><small>{en ? CANH_EN[c.ma][1] : c.mo}</small></span>
              </button>
            ))}
          </div>
          <label className={s.cong}><input type="checkbox" checked={kc.hieuUng} onChange={(e) => kc.doi({ hieuUng: e.target.checked })} /><span><b>{w.hieuUng}</b><small>{w.hieuUngMo}</small></span></label>
          <div className={s.am} role="group" aria-label={w.am}>
            <b>{w.am}</b>
            <div>{AM.map((m) => <button key={m} type="button" aria-pressed={am === m} onClick={() => { setAm(m); batAmNen(m); }}>{w.cacAm[m]}</button>)}</div>
            {am !== 'tat' && <label>{w.doTo} <input type="range" min={5} max={100} value={to} onChange={(e) => { const v = Number(e.target.value); setTo(v); toAmNen(v / 100); }} /></label>}
            <small>{w.amMo}</small>
          </div>
        </div>, document.body,
      )}
    </>
  );
}
