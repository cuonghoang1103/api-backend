'use client';
/** Kết quả một bài: điểm, từng phần, học gì tiếp, câu cần xem lại. Bài xếp lớp thì nói mức nên bắt đầu, không đụng mục tiêu đang đặt. */
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { GhiChuTiengViet } from '@/app/language/chu/GhiChuTiengViet';
import { NutNghe } from '@/components/language/ctl/chung';
import { CauHoi } from './CauHoi';
import { chamDe, duoiDiemLiet, tatCaCau } from './cham';
import { CHU_THI } from './chu';
import { tenTrongDe } from './chuDe';
import { maChu } from './DongChu';
import { hocTiep, type BuocHoc } from './hocTiep';
import type { DeThi, NnThi, TraLoi } from './kieu';
import { thuTuManh } from './phien';
import s from './deThi.module.css';

export type TrangLuu = 'luu' | 'khach' | 'het-luot' | 'chua-gui' | 'luyen';
const MOI_LAN = 15;

export function KetQua({ de, traLoi, luu, hang, dangGui, onGuiLai, onLamLai }: {
  de: DeThi; traLoi: TraLoi; luu: TrangLuu; hang: number | null; dangGui?: boolean; onGuiLai?: () => void; onLamLai: () => void;
}) {
  const tx = useChu(CHU_THI), tieng = useTieng();
  const kq = useMemo(() => chamDe(de, traLoi), [de, traLoi]);
  const tatCa = useMemo(() => tatCaCau(de), [de]);
  const [loc, setLoc] = useState<'sai' | 'het'>('sai');
  const [hienDen, setHienDen] = useState(MOI_LAN);
  const dau = useRef<HTMLHeadingElement>(null);
  useEffect(() => { dau.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }, []);

  const ds = loc === 'sai' ? tatCa.filter((c) => kq.sai.includes(c.cau.id)) : tatCa;
  const xl = kq.xepLop, liet = duoiDiemLiet(de, kq.phan);
  const tiep = hocTiep({ nn: de.nn, cap: xl ? xl.cap : de.cap, phan: kq.phan, xepLop: !!xl });
  const ghiLuu = { luu: tx.daLuu, khach: tx.luuMayKhach, 'het-luot': tx.luuMay, 'chua-gui': tx.chuaGui, luyen: tx.luuLuyen }[luu];

  return (
    <div className={s.ketQua}>
      <header className={s.kqDau}>
        <p className={s.nhac}>{tenTrongDe(de.ten, tieng)}</p>
        {xl ? (
          <>
            <h1 ref={dau} tabIndex={-1}>{xl.vuot ? tx.mucVuot : tx.mucCuaBan} <span className={s.mucLon}>{xl.cap === 'KANA' ? 'Kana' : xl.cap.replace(/^HSK/, 'HSK ')}</span></h1>
            <GhiChuTiengViet chu={xl.loTrinh} className={s.nhac} />
            <p className={s.dan}>{xl.loTrinh}</p>
            <p className={s.nhac}>{tx.mucGhi}</p>
          </>
        ) : (
          <>
            <h1 ref={dau} tabIndex={-1} className={s.diem}><span className="sr-only">{tx.ketQua} </span>{kq.diem}<small>/{kq.diemToiDa}</small></h1>
            <p className={s.dan}>{tx.dem(kq.dung, kq.tong)}{de.diemDat > 0 ? `. ${kq.dat ? tx.datRoi : tx.chuaDat(de.diemDat - kq.diem)}.` : '.'}</p>
            {liet.map((l) => <p key={l} className={s.bao}>{tx.liet[l]}</p>)}
            {de.kyThi !== 'JPD' && <p className={s.nhac}>{tx.khongPhaiThat}</p>}
          </>
        )}
        <p className={s.nhac} role="status">{ghiLuu}{hang ? ` ${tx.hangTuan(hang)}.` : ''}</p>
        {luu === 'khach' && <Link className={s.nutPhu} href={duongDangNhap(de.nn, de.id)}>{tx.dangNhap}</Link>}
        {luu === 'chua-gui' && <button type="button" className={s.nutChinh} disabled={dangGui} onClick={onGuiLai}>{dangGui ? tx.dangNop : tx.guiLai}</button>}
      </header>

      <section>
        <h2>{tx.tungPhan}</h2>
        <ul className={s.phanDs}>
          {kq.phan.map((p) => {
            const pt = p.tong ? Math.round((p.dung / p.tong) * 100) : 0;
            return <li key={p.id}><span>{tenTrongDe(p.ten, tieng)}</span><b>{p.diem}/{p.diemToiDa}</b><i aria-hidden><em style={{ width: `${pt}%` }} /></i><small>{tx.dem(p.dung, p.tong)}</small></li>;
          })}
        </ul>
      </section>

      <HocTiep ds={tiep} />
      {xl && <p><Link className={s.nutPhu} href={`/language/${de.nn}/de-thi#cap-${xl.cap}`}>{tx.thiCap}</Link></p>}

      {kq.tuCanOn.length > 0 && (
        <section>
          <h2>{tx.tuOn}</h2>
          <ul className={s.tuDs} lang={maChu(de.nn)}>{kq.tuCanOn.slice(0, 30).map((t) => <li key={t}>{t}<NutNghe chu={t} nn={de.nn} /></li>)}</ul>
        </section>
      )}

      <section>
        <div className={s.dauMuc}>
          <h2>{kq.sai.length ? tx.cauSai(kq.sai.length) : tx.khongSai}</h2>
          <div className={s.loc} role="group">
            {(['sai', 'het'] as const).map((x) => <button key={x} type="button" aria-pressed={loc === x} onClick={() => { setLoc(x); setHienDen(MOI_LAN); }}>{x === 'sai' ? tx.locSai : tx.locHet}</button>)}
          </div>
        </div>
        {tieng === 'en' && <p className={s.nhac}>{tx.loiGiaiViet}</p>}
        <ol className={s.dsXem}>
          {ds.slice(0, hienDen).map((c) => (
            <li key={c.cau.id}>
              <p className={s.nhac}>{tx.cauThu(tatCa.indexOf(c) + 1, tatCa.length)}</p>
              <CauHoi c={c} nn={de.nn} tl={traLoi[c.cau.id]} xep={thuTuManh(c.cau.manh, traLoi[c.cau.id])} cheDo="luyen" khoa hien />
            </li>
          ))}
        </ol>
        {ds.length > hienDen && <button type="button" className={s.nutPhu} onClick={() => setHienDen(hienDen + MOI_LAN)}>{tx.them(Math.min(MOI_LAN, ds.length - hienDen))}</button>}
      </section>

      <div className={s.hang}>
        <button type="button" className={s.nutChinh} onClick={onLamLai}>{tx.lamLai}</button>
        <Link className={s.nutPhu} href={`/language/${de.nn}/de-thi`}>{tx.veDanhSach}</Link>
      </div>
    </div>
  );
}

export const duongDangNhap = (nn: NnThi, id?: string) => `/login?callbackUrl=${encodeURIComponent(`/language/${nn}/de-thi${id ? `/${id}` : ''}`)}`;

export function HocTiep({ ds }: { ds: readonly BuocHoc[] }) {
  const tx = useChu(CHU_THI), tieng = useTieng();
  return ds.length ? (
    <section>
      <h2>{tx.hocTiep}</h2>
      <ul className={s.tiepDs}>{ds.map((b) => <li key={b.href}><Link href={b.href}><b>{b.ten[tieng]}</b><span>{b.mo[tieng]}</span></Link></li>)}</ul>
    </section>
  ) : null;
}
