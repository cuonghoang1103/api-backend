'use client';
/** Phòng nói: một màn một câu, đọc đề, chuẩn bị, nói, rồi sang câu sau. Bài mẫu chỉ mở ở màn tự chấm. */
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Mic, Square, Volume2, X } from 'lucide-react';
import { useMicro } from '@/components/sach-hoc/useMicro';
import { useChu } from '@/app/language/chu/chung';
import { GhiChuTiengViet } from '@/app/language/chu/GhiChuTiengViet';
import { CHU_KIEM_TRA_NOI } from '@/app/language/chu/kiemTraNoi';
import { coGiong, docTu } from '@/lib/phongThi/tuThuoc';
import { Hop, Phu } from '../de-thi/Hop';
import { hienGio } from '../de-thi/phien';
import type { BaiKiemTra, CauKiemTra } from './kieu';
import s from '../de-thi/deThi.module.css';

/** `url` chỉ có khi ghi âm; `coTieng` false = bản ghi gần như im lặng. */
export interface TraLoi { giay: number; url?: string; coTieng?: boolean }
export const imGiong = () => { if (coGiong()) window.speechSynthesis.cancel(); };

/** Đếm lùi theo giờ thật: tab ngủ rồi mở lại vẫn đúng giờ. */
function DemLui({ giay, onHet }: { giay: number; onHet?: () => void }) {
  const [con, setCon] = useState(giay);
  const goi = useRef(onHet); goi.current = onHet;
  useEffect(() => {
    const het = Date.now() + giay * 1000;
    const t = setInterval(() => {
      const c = Math.max(0, het - Date.now());
      setCon(c / 1000);
      if (c <= 0) { clearInterval(t); goi.current?.(); }
    }, 250);
    return () => clearInterval(t);
  }, [giay]);
  return <p className={s.demLui} role="timer">{hienGio(con * 1000)}</p>;
}

export function Phong({ bai, ghiAm, onTraLoi, onXong, onThoat }: { bai: BaiKiemTra; ghiAm: boolean; onTraLoi: (id: string, x: TraLoi) => void; onXong: () => void; onThoat: () => void }) {
  const tx = useChu(CHU_KIEM_TRA_NOI);
  const [v, setV] = useState(0);
  const [ghi, setGhi] = useState(ghiAm);
  const [daLam, setDaLam] = useState(false);
  const [hoiThoat, setHoiThoat] = useState(false);
  const c = bai.cau[v], tong = bai.cau.length;
  useEffect(() => imGiong, []);
  const sau = () => { imGiong(); if (v + 1 < tong) setV(v + 1); else onXong(); };
  return (
    <div className={s.phong}>
      <header className={s.tren}>
        <button type="button" className={s.nutNhe} onClick={() => { if (daLam || v) setHoiThoat(true); else onThoat(); }}><X size={20} aria-hidden /> {tx.thoat}</button>
        <p className={s.tenPhan}>{tx[`phan_${c.phan}`]}</p>
        <p className={s.dongHo}>{v + 1}/{tong}</p>
      </header>
      <div className={s.tien} aria-hidden><i style={{ width: `${(v / tong) * 100}%` }} /></div>
      <div className={s.than}>
        <MotCau key={c.id} c={c} cuoi={v + 1 === tong} ghi={ghi} onBoMicro={() => setGhi(false)} onSau={sau} onTraLoi={(x) => { setDaLam(true); onTraLoi(c.id, x); }} />
      </div>
      {hoiThoat && (
        <Hop tieuDe={tx.thoatHoi} dong={tx.oLai} onDong={() => setHoiThoat(false)}>
          <Phu>{tx.thoatMo}</Phu>
          <button type="button" className={s.nutChinh} onClick={() => setHoiThoat(false)}>{tx.oLai}</button>
          <button type="button" className={s.nutPhu} onClick={onThoat}>{tx.thoat}</button>
        </Hop>
      )}
    </div>
  );
}

function MotCau({ c, cuoi, ghi, onTraLoi, onBoMicro, onSau }: { c: CauKiemTra; cuoi: boolean; ghi: boolean; onTraLoi: (x: TraLoi) => void; onBoMicro: () => void; onSau: () => void }) {
  const tx = useChu(CHU_KIEM_TRA_NOI);
  const [pha, setPha] = useState<'de' | 'chuanBi' | 'noi' | 'xong'>('de');
  const [kq, setKq] = useState<TraLoi | null>(null);
  const [lan, setLan] = useState(0);
  const [hienNghia, setHienNghia] = useState(false);
  const tu = useRef(0), dau = useRef<HTMLHeadingElement>(null);
  useEffect(() => { dau.current?.focus({ preventScroll: true }); }, []);
  const xong = (x: TraLoi) => { setKq(x); onTraLoi(x); setLan((n) => n + 1); setPha('xong'); };
  const giay = () => Math.min(c.giayNoi, Math.max(1, Math.round((Date.now() - tu.current) / 1000)));
  const mic = useMicro({ toiDaMs: c.giayNoi * 1000, onXong: (blob, { coTieng }) => xong({ url: URL.createObjectURL(blob), giay: giay(), coTieng }) });
  useEffect(() => { if (mic.trangThai === 'ghi') tu.current = Date.now(); }, [mic.trangThai]);
  const noi = () => { imGiong(); tu.current = Date.now(); setPha('noi'); if (ghi) void mic.batDau(); };
  const chuanBi = () => { imGiong(); setPha('chuanBi'); };

  return (
    <section className={s.giua}>
      {c.boiCanh && <><GhiChuTiengViet chu={c.boiCanh} className={s.nhac} /><p className={s.dan}>{c.boiCanh}</p></>}
      <h1 ref={dau} tabIndex={-1} lang="en">{c.hoi}</h1>
      {hienNghia ? <p className={s.dan} lang="vi">{c.nghia}</p> : <button type="button" className={s.chuNut} onClick={() => setHienNghia(true)}>{tx.xemNghia}</button>}
      {c.goiY && (
        <div className={s.theDe}>
          <p className={s.nhac}>{tx.theNoi}</p>
          <ul className={s.goiY}>{c.goiY.map((g) => <li key={g.en}><span lang="en">{g.en}</span>{hienNghia && <span className={s.nghia} lang="vi"> {g.vi}</span>}</li>)}</ul>
        </div>
      )}

      {pha === 'de' && (
        <>
          <div className={s.hang}>
            {coGiong() && <button type="button" className={s.nutPhu} onClick={() => docTu(c.hoi, 'en')}><Volume2 size={20} aria-hidden /> {tx.ngheHoi}</button>}
            <button type="button" className={s.nutChinh} onClick={c.giayChuanBi ? chuanBi : noi}>{!c.giayChuanBi && <Mic size={20} aria-hidden />} {c.giayChuanBi ? tx.chuanBi : tx.noi}</button>
          </div>
          <p className={s.nhac}>{c.giayChuanBi ? tx.giayCaHai(c.giayChuanBi, c.giayNoi) : tx.giayNoi(c.giayNoi)}</p>
          <button type="button" className={s.chuNut} onClick={onSau}>{tx.boCau}</button>
        </>
      )}
      {pha === 'chuanBi' && <><p className={s.pha} role="status">{tx.dangChuanBi}</p><DemLui giay={c.giayChuanBi} onHet={noi} /><button type="button" className={s.nutChinh} onClick={noi}>{tx.noiLuon}</button></>}
      {pha === 'noi' && (ghi && mic.trangThai !== 'ghi' ? (
        mic.loi ? (
          <>
            <p className={s.bao} role="alert">{mic.loi}</p>
            <div className={s.hang}>
              <button type="button" className={s.nutChinh} onClick={noi}>{tx.thuLai}</button>
              <button type="button" className={s.nutPhu} onClick={() => { onBoMicro(); setPha('de'); }}>{tx.khongMicro}</button>
            </div>
          </>
        ) : <p className={s.pha} role="status">{tx.moMicro}</p>
      ) : (
        <>
          <p className={s.pha} role="status"><Mic size={30} aria-hidden /> {tx.dangNoi}</p>
          {ghi && <div className={s.muc} aria-hidden><i style={{ transform: `scaleX(${Math.max(0.04, mic.muc)})` }} /></div>}
          <DemLui giay={c.giayNoi} onHet={ghi ? undefined : () => xong({ giay: c.giayNoi })} />
          <button type="button" className={s.nutChinh} onClick={() => { if (ghi) mic.dung(); else xong({ giay: giay() }); }}><Square size={18} aria-hidden /> {tx.noiXong}</button>
        </>
      ))}
      {pha === 'xong' && kq && (
        <>
          <p className={s.pha} role="status">{kq.url ? tx.daGhi(kq.giay, c.giayNoi) : tx.daNoi}</p>
          {kq.coTieng === false && <p className={s.bao} role="alert">{tx.khongNghe}</p>}
          <div className={s.hang}>
            {lan < 2 && <button type="button" className={s.nutPhu} onClick={noi}>{tx.ghiLai}</button>}
            <button type="button" className={s.nutChinh} onClick={onSau}>{cuoi ? tx.xemLai : <>{tx.cauSau} <ArrowRight size={20} aria-hidden /></>}</button>
          </div>
        </>
      )}
    </section>
  );
}
