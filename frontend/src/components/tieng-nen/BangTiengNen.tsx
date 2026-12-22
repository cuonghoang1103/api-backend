'use client';
/** Bảng tiếng nền: bật/tắt, âm lượng chung, bộ sẵn, bộ tự lưu, hai mươi thanh. Dùng ở trang Không gian và ở mục học bài. */
import { useId, useState, type CSSProperties } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { chuKhongGian, haiTieng } from '@/lib/khongGian/chu';
import { HAN_BO, dangLaBo, useKhongGian } from '@/lib/khongGian/kho';
import { BO_SAN, NHOM, TEN_LOP, tiengTheo, type MaLop } from '@/lib/khongGian/lopTieng';
import s from './tiengNen.module.css';

export const phanTram = (v: number) => ({ '--p': `${Math.round(v * 100)}%` }) as CSSProperties;

function Thanh({ k, ten }: { k: MaLop; ten: string }) {
  const v = useKhongGian((x) => x.muc[k] ?? 0), dat = useKhongGian((x) => x.datLop);
  return (
    <label className={s.thanh} data-co={v > 0 || undefined}>
      <span>{ten}</span>
      <input type="range" min={0} max={100} value={Math.round(v * 100)} style={phanTram(v)} onChange={(e) => dat(k, Number(e.target.value) / 100)} />
    </label>
  );
}

export default function BangTiengNen({ lang, trongCanh = false }: { lang: 'vi' | 'en'; trongCanh?: boolean }) {
  const t = chuKhongGian(lang), id = useId();
  const { bat, tong, muc, bo, chinhTay, canh, tiet, loiTieng, batTieng, tatTieng, datTong, datBo, luuBo, xoaBo, sua } = useKhongGian();
  const [ten, setTen] = useState(''), [loi, setLoi] = useState('');
  const luu = (e: React.FormEvent) => {
    e.preventDefault();
    if (luuBo(ten)) { setTen(''); setLoi(''); } else if (bo.length >= HAN_BO) setLoi(t.boDay);
  };
  return (
    <div className={s.bang}>
      <div className={s.dau}>
        <button type="button" className={s.congTac} data-bat={bat || undefined} aria-pressed={bat} onClick={() => (bat ? tatTieng() : void batTieng())}>
          {bat ? <Volume2 size={20} aria-hidden /> : <VolumeX size={20} aria-hidden />}{bat ? t.tat : t.bat}
        </button>
        <input type="range" min={0} max={100} value={Math.round(tong * 100)} style={phanTram(tong)} aria-label={t.amChung} title={t.amChung} onChange={(e) => datTong(Number(e.target.value) / 100)} />
      </div>
      {loiTieng && <p className={s.loi} role="alert">{t.tiengHong}</p>}

      <h3 id={`${id}s`}>{t.boSan}</h3>
      <div className={s.chon} role="group" aria-labelledby={`${id}s`}>
        {BO_SAN.map((b) => { const co = dangLaBo(b.muc, muc); return <button key={b.ma} type="button" data-bat={co || undefined} aria-pressed={co} onClick={() => datBo(b.muc)}>{haiTieng(lang, b.ten)}</button>; })}
      </div>
      {bo.length > 0 && (
        <>
          <h3 id={`${id}m`}>{t.boMinh}</h3>
          <div className={s.chon} role="group" aria-labelledby={`${id}m`}>
            {bo.map((b) => { const co = dangLaBo(b.muc, muc); return (
              <span key={b.ten} className={s.boMinh}>
                <button type="button" data-bat={co || undefined} aria-pressed={co} onClick={() => datBo(b.muc)}>{b.ten}</button>
                <button type="button" className={s.xoa} aria-label={t.xoaBo(b.ten)} title={t.xoaBo(b.ten)} onClick={() => xoaBo(b.ten)}><X size={16} aria-hidden /></button>
              </span>
            ); })}
          </div>
        </>
      )}
      {NHOM.map((n) => (
        <section key={n.ma} aria-labelledby={`${id}${n.ma}`}>
          <h3 id={`${id}${n.ma}`}>{haiTieng(lang, n.ten)}</h3>
          {n.lop.map((k) => <Thanh key={k} k={k} ten={haiTieng(lang, TEN_LOP[k])} />)}
        </section>
      ))}
      <form className={s.luu} onSubmit={luu}>
        <label htmlFor={`${id}t`}>{t.luuBo}</label>
        <div><input id={`${id}t`} type="text" maxLength={40} placeholder={t.tenBo} value={ten} onChange={(e) => { setTen(e.target.value); setLoi(''); }} /><button type="submit" disabled={!ten.trim()}>{t.luu}</button></div>
        {loi && <p className={s.loi} role="alert">{loi}</p>}
      </form>
      {trongCanh && (chinhTay
        ? <button type="button" className={s.phu} onClick={() => { const m = tiengTheo(canh, tiet); datBo(m); sua({ chinhTay: false }); }}>{t.theoCanh}</button>
        : <p className={s.ghi}>{t.nenGhi}</p>)}
      <p className={s.ghi}>{t.tuNho}</p>
    </div>
  );
}
