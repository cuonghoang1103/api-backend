'use client';

/** Nút "Khung cảnh" + bảng chọn: chín cảnh, tắt/bật hiệu ứng, âm nền. Bảng vẽ ở <body> để không bị khung bài cắt hay phủ tối. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { batAmNen, tatAmNen, toAmNen } from './amNen';
import { DS_CANH, type AmNen } from './khungCanh';
import type { KhungCanhDangDung } from './useKhungCanh';
import s from './khungCanh.module.css';

const AM: [AmNen, string][] = [['tat', 'Tắt'], ['mua', 'Mưa'], ['song', 'Sóng biển'], ['gio', 'Gió rừng']];

export function NutKhungCanh({ kc, lop }: { kc: KhungCanhDangDung; lop: string }) {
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
      <button ref={nut} type="button" className={lop} aria-haspopup="dialog" aria-expanded={dangMo} onClick={mo}>Khung cảnh</button>
      {cho && createPortal(
        <div ref={bang} role="dialog" aria-label="Chọn khung cảnh học" className={s.bang} style={{ right: cho.phai, top: cho.tren }}>
          <header><h2>Khung cảnh</h2><button type="button" onClick={dong}>Đóng</button></header>
          <div role="radiogroup" aria-label="Khung cảnh" className={s.luoi}>
            {DS_CANH.map((c, i) => (
              <button key={c.ma} type="button" role="radio" aria-checked={kc.chon === c.ma} tabIndex={kc.chon === c.ma ? 0 : -1} onKeyDown={(e) => muiTen(e, i)} onClick={() => kc.doi({ canh: c.ma })}>
                <i style={{ background: c.mau }} /><span><b>{c.ten}</b><small>{c.mo}</small></span>
              </button>
            ))}
          </div>
          <label className={s.cong}><input type="checkbox" checked={kc.hieuUng} onChange={(e) => kc.doi({ hieuUng: e.target.checked })} /><span><b>Hiệu ứng nhẹ</b><small>Tuyết, lá, mưa ở quanh tờ giấy. Tự dừng khi bạn gõ bài hoặc nghe.</small></span></label>
          <div className={s.am} role="group" aria-label="Âm nền">
            <b>Âm nền</b>
            <div>{AM.map(([m, t]) => <button key={m} type="button" aria-pressed={am === m} onClick={() => { setAm(m); batAmNen(m); }}>{t}</button>)}</div>
            {am !== 'tat' && <label>Độ to <input type="range" min={5} max={100} value={to} onChange={(e) => { const v = Number(e.target.value); setTo(v); toAmNen(v / 100); }} /></label>}
            <small>Tự nhỏ lại khi có giọng đọc. Mỗi lần mở trang đều bắt đầu ở Tắt.</small>
          </div>
        </div>, document.body,
      )}
    </>
  );
}
