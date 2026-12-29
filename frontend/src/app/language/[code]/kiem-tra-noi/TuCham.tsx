'use client';
/** Nghe lại từng câu, đối chiếu bài mẫu, rồi tự chấm sáu mục. */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, Volume2 } from 'lucide-react';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { GhiChuTiengViet } from '@/app/language/chu/GhiChuTiengViet';
import { CHU_KIEM_TRA_NOI } from '@/app/language/chu/kiemTraNoi';
import { tieuDeTabEn } from '@/app/language/tieuDeTabEn';
import { coGiong, docTu } from '@/lib/phongThi/tuThuoc';
import { khoMay } from '../de-thi/phien';
import { DIEM_TOI_DA, ghiLanTruoc, xepLoai, type BaiKiemTra, type CauKiemTra } from './kieu';
import { imGiong, type TraLoi } from './Phong';
import s from '../de-thi/deThi.module.css';

export function TuCham({ bai, traLoi, onLai, onVe }: { bai: BaiKiemTra; traLoi: Record<string, TraLoi>; onLai: () => void; onVe: () => void }) {
  const tx = useChu(CHU_KIEM_TRA_NOI), tieng = useTieng();
  const [tich, setTich] = useState<ReadonlySet<string>>(new Set());
  const [diem, setDiem] = useState<Record<string, number>>({});
  const dau = useRef<HTMLHeadingElement>(null);
  useEffect(() => { dau.current?.focus({ preventScroll: true }); return imGiong; }, []);
  const doiTich = (k: string) => setTich((c) => { const m = new Set(c); if (!m.delete(k)) m.add(k); return m; });
  const daNoi = bai.cau.filter((c) => traLoi[c.id] && traLoi[c.id].coTieng !== false);
  const kq = xepLoai(bai, diem), tong = kq?.tong;
  useEffect(() => { if (tong !== undefined) ghiLanTruoc(khoMay(), bai.cap, { tong, luc: Date.now() }); }, [tong, bai.cap]);
  const con = bai.tuCham.filter((t) => diem[t.ma] === undefined).length;
  const tiep = kq && kq.loai === 'sang' ? bai.dat : bai.chuaDat;

  return (
    <div className={s.ketQua}>
      <header className={s.kqDau}>
        <h1 ref={dau} tabIndex={-1}>{tx.tenBai(bai.cap)}</h1>
        <h2>{tx.ngheLai}</h2>
        <p className={s.dan}>{tx.ngheLaiMo}</p>
        <GhiChuTiengViet chu={bai.cau[0].nghia} className={s.nhac} />
      </header>
      <section>
        <ol className={s.dsXem}>{bai.cau.map((c) => <XemCau key={c.id} c={c} x={traLoi[c.id]} tich={tich} onTich={doiTich} />)}</ol>
      </section>

      <section>
        <h2>{tx.bangCham}</h2>
        {daNoi.length === 0 ? <p className={s.dan}>{tx.chuaNoi}</p> : (
          <>
            <p className={s.dan}>{tx.bangChamMo} {tx.demY(tich.size, bai.cau.filter((c) => traLoi[c.id]).reduce((a, c) => a + c.y.length, 0))}</p>
            {bai.tuCham.map((t) => (
              <fieldset key={t.ma} className={s.cheDo}>
                <legend>{t.ten}</legend>
                {t.muc.map((m, i) => (
                  <label key={m} data-chon={diem[t.ma] === i || undefined}>
                    <input type="radio" name={`cham-${t.ma}`} checked={diem[t.ma] === i} onChange={() => setDiem((d) => ({ ...d, [t.ma]: i }))} />
                    <span>{m}</span>
                  </label>
                ))}
              </fieldset>
            ))}
            {!kq && <p className={s.nhac}>{tx.chamDu(con)}</p>}
          </>
        )}
      </section>

      <div role="status">
        {kq && (
          <section className={s.kqDau}>
            <h2>{tx.ketQua}</h2>
            <p className={s.diem}>{kq.tong}<small>/{DIEM_TOI_DA}</small></p>
            <p className={s.dan}>{kq.loai === 'sang' ? (bai.cap === 'B2' ? tx.sangCuoi : tx.sang) : tx[kq.loai]}</p>
            <p><Link className={s.lien} href={tiep.href}>{tieng === 'vi' ? tiep.ten : tieuDeTabEn(tiep.href) ?? tiep.ten}</Link></p>
            {kq.luyen.length > 0 && <><h2>{tx.nenLuyen}</h2>{kq.luyen.map((t) => <p key={t.ma} className={s.giai}><b>{t.ten}.</b> {t.luyen}</p>)}</>}
            <p className={s.nhac}>{tx.tuCham}</p>
          </section>
        )}
      </div>
      <div className={s.hang}>
        <button type="button" className={s.nutChinh} onClick={onLai}>{tx.lamLai}</button>
        <button type="button" className={s.nutPhu} onClick={onVe}>{tx.veDanhSach}</button>
      </div>
    </div>
  );
}

function XemCau({ c, x, tich, onTich }: { c: CauKiemTra; x?: TraLoi; tich: ReadonlySet<string>; onTich: (k: string) => void }) {
  const tx = useChu(CHU_KIEM_TRA_NOI);
  return (
    <li>
      <p className={s.soCau}>{tx[`phan_${c.phan}`]}</p>
      <div className={s.de}>
        {c.boiCanh && <p className={s.nghia} lang="vi">{c.boiCanh}</p>}
        <p lang="en"><b>{c.hoi}</b></p>
        <p className={s.nghia} lang="vi">{c.nghia}</p>
      </div>
      {!x ? <p className={s.nhac}>{tx.daBo}</p> : (
        <>
          {x.url ? <div className={s.giongMinh}><audio controls src={x.url} onPlay={imGiong} /><p className={s.nhac}>{x.coTieng === false ? tx.khongNghe : tx.daGhi(x.giay, c.giayNoi)}</p></div> : <p className={s.nhac}>{tx.khongBanGhi}</p>}
          <fieldset className={s.luaChon}>
            <legend className={s.huongDan}>{tx.yDaNoi}</legend>
            {c.y.map((y, i) => {
              const k = `${c.id}:${i}`, co = tich.has(k);
              return <label key={k} className={s.lc} data-chon={co || undefined}><input type="checkbox" checked={co} onChange={() => onTich(k)} /><span className={s.lcSo} aria-hidden>{co && <Check size={18} />}</span><span className={s.lcChu}>{y}</span></label>;
            })}
          </fieldset>
        </>
      )}
      <div className={s.loiGiai}>
        <details>
          <summary>{tx.baiMau}</summary>
          {c.mau.map((m) => (
            <div key={m.en} className={s.hang} style={{ marginTop: 6, flexWrap: 'nowrap' }}>
              {coGiong() && <button type="button" className={s.nutNhe} onClick={() => docTu(m.en, 'en')} aria-label={`${tx.ngheCau}: ${m.en}`}><Volume2 size={20} aria-hidden /></button>}
              <p className={s.de}><span lang="en">{m.en}</span><br /><span className={s.nghia} lang="vi">{m.vi}</span></p>
            </div>
          ))}
        </details>
        <details>
          <summary>{tx.cum}</summary>
          <ul className={s.goiY}>{c.cum.map((m) => <li key={m.en}><b lang="en">{m.en}</b> <span className={s.nghia} lang="vi">{m.vi}</span></li>)}</ul>
        </details>
        <details>
          <summary>{tx.loi}</summary>
          {c.loi.map((l) => <p key={l.tranh} className={s.giai}><s lang="en">{l.tranh}</s> {tx.thayBang} <b lang="en">{l.nen}</b><br />{l.vi}</p>)}
        </details>
      </div>
    </li>
  );
}
