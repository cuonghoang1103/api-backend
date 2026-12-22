'use client';

/** Cân thanh điệu: đĩa cân lên xuống theo cao độ đo từ giọng người bản xứ, người học đặt đúng quả cân. Nguồn tiếng: am/NGUON.md. */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { phanDaPhat, play } from '@/components/sach-hoc/audio';
import { keu, useIm } from '@/lib/amThanhHoc';
import { ANH } from './anh';
import { DAU, duongCaoDo, gocCan, KE, LUOT, type KhoThanh } from './thanh';
import s from './luyen.module.css';
import { useChuTuDien } from './useChuTuDien';
import { Dam } from '@/components/sach-hoc/chu/nen';

export function CanThanh({ xong }: { xong: { ten: string; mo: () => void } }) {
  const cx = useChuTuDien();
  const [kho, setKho] = useState<KhoThanh | null>(null);
  const [hong, setHong] = useState(false);
  const [lan, setLan] = useState(0);
  const [i, setI] = useState(0);
  const [chon, setChon] = useState(0);
  const [chay, setChay] = useState<string | null>(null);
  const [daNghe, setDaNghe] = useState(false);
  const [giay, setGiay] = useState(0);
  const url = useRef<Record<string, string>>({});
  const khung = useRef<HTMLDivElement>(null);
  const tieuDe = useRef<HTMLHeadingElement>(null);
  const [chu, am, thanh, nghia] = LUOT[i];
  const dung = chon === thanh;
  const im = useIm();

  useEffect(() => {
    let con = true;
    setHong(false);
    import('./am/thanh.json').then((m) => { if (con) setKho((m.default ?? m) as unknown as KhoThanh); }, () => { if (con) setHong(true); });
    return () => { con = false; };
  }, [lan]);
  useEffect(() => { const u = url; return () => { Object.values(u.current).forEach((x) => URL.revokeObjectURL(x)); u.current = {}; }; }, []);

  const nghe = useCallback((k: string) => {
    if (!kho) return;
    url.current[k] ??= URL.createObjectURL(new Blob([Uint8Array.from(atob(kho[k].am), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' }));
    void play({ text: '', sfx: url.current[k] }, () => { setChay(null); setGiay(0); setDaNghe(true); });
    setChay(k);
    keu('canDong', { truocGiong: true });
  }, [kho]);

  /* Theo tiếng đang phát: giây hiện tại → góc đòn cân + đường mực. Tắt chuyển động thì cân đứng yên, đường mực hiện đủ khi đọc xong. */
  useEffect(() => {
    const el = khung.current;
    if (!chay || !kho || !el) { el?.style.setProperty('--goc', '0deg'); return; }
    const it = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let r = 0;
    const vong = () => {
      const t = (phanDaPhat() ?? 0) * kho[chay].dai;
      if (!it) { el.style.setProperty('--goc', `${gocCan(kho[chay].f0, t).toFixed(2)}deg`); setGiay(t); }
      r = requestAnimationFrame(vong);
    };
    r = requestAnimationFrame(vong);
    return () => cancelAnimationFrame(r);
  }, [chay, kho]);

  const tiep = () => { setI(i + 1); setChon(0); setDaNghe(false); requestAnimationFrame(() => tieuDe.current?.focus({ preventScroll: true })); };
  const kDung = `${am}${thanh}`, kSai = chon && !dung ? `${am}${chon}` : '';
  const muc = !kho ? '' : chay === kDung ? duongCaoDo(kho[kDung].f0, giay) : daNghe || dung ? duongCaoDo(kho[kDung].f0) : '';

  return (
    <div className={`${s.hai} ${s.tuong}`}>
      <div>
        <div ref={khung} className={s.can} aria-hidden>
          <i className={s.day} />
          <img className={s.don} src={ANH.don} alt="" width={1300} height={150} />
          <span className={s.qua} style={{ '--u': dung ? 0.75 + thanh * 0.33 : 1.15 } as CSSProperties}><img src={ANH.qua} alt="" width={260} height={360} /><b>{dung ? thanh : '?'}</b></span>
          <span className={s.dia}><img src={ANH.diaCan} alt="" width={520} height={780} /><span className={s.khoi} lang="zh"><span>{chu}</span></span></span>
        </div>
        <div className={s.bonQua} {...im} role="group" aria-label={cx.chonThanh}>
          {[1, 2, 3, 4].map((k) => (
            <button key={k} type="button" disabled={dung || !!chay || !kho} data-chon={chon === k || undefined} aria-label={cx.thanhX(k, DAU[am][k - 1])} onClick={() => { setChon(k); nghe(`${am}${k}`); }}>
              <img src={ANH.qua} alt="" width={260} height={360} /><b>{DAU[am][k - 1]}</b><small>{cx.thanhNho(k)}</small>
            </button>
          ))}
        </div>
      </div>
      <div className={s.giay}>
        <p className={s.thu}>{cx.luotCan(i + 1, LUOT.length)}</p>
        <h2 ref={tieuDe} tabIndex={-1}>{cx.nangMay}</h2>
        <svg viewBox="0 0 400 190" width="100%" role="img" aria-label={cx.duongCao} className={s.duong}>
          <path d="M10 15H390M10 55H390M10 95H390M10 135H390M10 175H390" stroke="#c2392a" strokeWidth="1.6" opacity="0.5" />
          {kSai && kho && <path d={duongCaoDo(kho[kSai].f0)} fill="none" stroke="#b5251a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 13" />}
          <path d={muc} fill="none" stroke="#1a0f0c" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className={s.loi} aria-live="polite">
          <p>
            {hong ? cx.loiTieng
              : dung ? <Dam t={cx.canDung(DAU[am][thanh - 1], cx.nghiaCan[chu] ?? nghia, cx.ke[thanh - 1])} />
                : chon ? <Dam t={cx.canSai(DAU[am][chon - 1])} />
                  : daNghe ? cx.duongMuc : cx.nhinDia}
          </p>
        </div>
        <div className={s.viec}>
          {hong ? <button type="button" className={s.the} onClick={() => setLan((x) => x + 1)}>{cx.taiLai}</button>
            : <button type="button" className={`${s.the} ${dung ? '' : s.son}`} disabled={!kho || !!chay} onClick={() => nghe(kDung)}>{!kho ? cx.dangTaiTieng : chay ? cx.dangCan : daNghe ? cx.ngheLai : cx.datChu}</button>}
          {dung && !chay && (i < LUOT.length - 1 ? <button type="button" className={`${s.the} ${s.son}`} onClick={tiep}>{cx.canKhac}</button> : <button type="button" className={`${s.the} ${s.son}`} {...im} onClick={() => { keu('chieng'); xong.mo(); }}>{xong.ten}</button>)}
        </div>
        <p className={s.nguon}>{cx.nguonCan} (<a href="https://github.com/hugolpz/audio-cmn" target="_blank" rel="noreferrer">{cx.nguon}</a>, CC BY-SA 4.0).</p>
      </div>
    </div>
  );
}
