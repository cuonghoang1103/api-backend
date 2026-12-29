'use client';
/** Phòng thi: mỗi màn một câu. Trạng thái nằm trong `Phien` (phien.ts), lưu trên máy sau mỗi thay đổi và mỗi 5 giây. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Flag, LayoutGrid, X } from 'lucide-react';
import { stopAudio } from '@/components/sach-hoc/audio';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { apiThi, hetLuot } from './api';
import { CauHoi } from './CauHoi';
import { daTraLoi } from './cham';
import { CHU_THI } from './chu';
import { tenTrongDe } from './chuDe';
import { Hop, Phu } from './Hop';
import type { DeThi } from './kieu';
import { baiTrong, chiaKhoi, chinhViTri, chuaLam, congGio, conLai, ghiNhap, hienGio, khoaNghe, khoMay, xepManh, xoaNhap, type LuotNghe, type Phien } from './phien';
import s from './deThi.module.css';

export function PhongThi({ de, dau, nguoi, dangNhap, onNop, onThoat }: {
  de: DeThi; dau: Phien; nguoi: string; dangNhap: boolean;
  onNop: (p: Phien) => void; onThoat: () => void;
}) {
  const tx = useChu(CHU_THI), tieng = useTieng();
  const khoi = useMemo(() => chiaKhoi(de), [de]);
  const [p, setP] = useState<Phien>(() => chinhViTri(dau, khoi));
  const [man, setMan] = useState<'cau' | 'soat' | 'cho'>(() => (dau.daDung[khoi[chinhViTri(dau, khoi).khoi].id] === undefined && dau.khoi > 0 ? 'cho' : 'cau'));
  const [hop, setHop] = useState<'thoat' | 'luoi' | null>(null);
  const [vuaHet, setVuaHet] = useState(false);
  const thi = p.cheDo === 'thi', k = khoi[p.khoi], c = k.cau[p.cau], cuoiCung = p.khoi === khoi.length - 1;

  /* ── đồng hồ: đếm vào ref, mỗi giây vẽ lại một lần ── */
  const gio = useRef<Record<string, number>>({ ...dau.daDung });
  const [con, setCon] = useState(() => conLai(k.phut, gio.current[k.id] ?? 0));
  const moi = useRef(p); moi.current = p;
  const boDi = useRef(false);
  const luu = useCallback(() => { if (!boDi.current) ghiNhap(khoMay(), nguoi, { ...moi.current, daDung: { ...gio.current } }); }, [nguoi]);
  useEffect(luu, [p, luu]);
  useEffect(() => {
    const t = setInterval(luu, 5000);
    window.addEventListener('pagehide', luu);
    return () => { clearInterval(t); window.removeEventListener('pagehide', luu); luu(); };
  }, [luu]);

  const dongNop = useRef(false);
  const nop = useCallback(() => {
    if (dongNop.current) return;
    dongNop.current = true; boDi.current = true;
    stopAudio();
    onNop({ ...moi.current, daDung: { ...gio.current } });
  }, [onNop]);
  const quaKhoi = useCallback((hetGio: boolean) => {
    stopAudio(); setHop(null);
    if (moi.current.khoi >= khoi.length - 1) { nop(); return; }
    setVuaHet(hetGio); setMan('cho');
    setP((x) => ({ ...x, khoi: x.khoi + 1, cau: 0 }));
  }, [khoi.length, nop]);

  const chay = thi && man !== 'cho';
  useEffect(() => {
    if (!chay) return;
    gio.current[k.id] ??= 0;
    let truoc = Date.now(), xong = false;
    setCon(conLai(k.phut, gio.current[k.id]));
    const t = setInterval(() => {
      const nay = Date.now();
      gio.current[k.id] = congGio(gio.current[k.id], nay - truoc); truoc = nay;
      const r = conLai(k.phut, gio.current[k.id]);
      setCon(r);
      if (r <= 0 && !xong) { xong = true; quaKhoi(true); }
    }, 1000);
    return () => clearInterval(t);
  }, [chay, k.id, k.phut, quaKhoi]);

  /* ── mở lượt trên máy chủ khi trả lời câu ĐẦU TIÊN: mở ra xem rồi thoát thì không mất lượt nào ── */
  const daMo = useRef(p.luotId !== undefined);
  const coTraLoi = !baiTrong(p);
  useEffect(() => {
    if (!coTraLoi || !thi || !dangNhap || daMo.current || p.khongLuu) return;
    daMo.current = true;
    apiThi.batDau(de.id).then((r) => setP((x) => ({ ...x, luotId: r.luotId })))
      .catch((e) => { if (hetLuot(e)) setP((x) => ({ ...x, khongLuu: true })); else daMo.current = false; /* lúc nộp mở lại */ });
  }, [coTraLoi, thi, dangNhap, de.id, p.khongLuu]);

  /* ── đổi câu ── */
  const dau0 = useRef<HTMLHeadingElement>(null), cuon = useRef<HTMLDivElement>(null);
  const den = (i: number) => { setP((x) => ({ ...x, cau: Math.min(Math.max(0, i), khoi[x.khoi].cau.length - 1) })); setMan('cau'); setHop(null); };
  const viTri = `${man}:${p.khoi}:${p.cau}`, viTriCu = useRef(viTri);
  useEffect(() => {
    if (viTriCu.current === viTri) return;
    viTriCu.current = viTri;
    cuon.current?.scrollTo({ top: 0 });
    dau0.current?.focus({ preventScroll: true });
  }, [viTri]);
  const soat = () => { stopAudio(); setMan('soat'); setHop(null); };

  const datTraLoi = (x: number | string | undefined) => setP((o) => {
    const { [c.cau.id]: _bo, ...con0 } = o.traLoi;
    return { ...o, traLoi: x === undefined ? con0 : { ...con0, [c.cau.id]: x } };
  });
  const datNghe = (kn: string, l: LuotNghe) => setP((o) => ({ ...o, nghe: { ...o.nghe, [kn]: l } }));
  const co = p.danhDau.includes(c.cau.id), daXem = p.daXem.includes(c.cau.id);
  const doiDau = () => setP((o) => ({ ...o, danhDau: co ? o.danhDau.filter((x) => x !== c.cau.id) : [...o.danhDau, c.cau.id] }));

  const thoat = () => { if (baiTrong(p)) { bo(); return; } setHop('thoat'); };
  const bo = () => { boDi.current = true; stopAudio(); xoaNhap(khoMay(), nguoi, de.id); onThoat(); };
  const kn = khoaNghe(c);
  const tenPhan = tenTrongDe(de.kyThi === 'XEP-LOP' ? de.ten : k.ten, tieng);
  const soDau = k.cau.filter((x) => p.danhDau.includes(x.cau.id)).length;

  return (
    <div className={s.phong}>
      <header className={s.tren}>
        <button type="button" className={s.nutNhe} onClick={thoat}><X size={20} aria-hidden /> {tx.thoat}</button>
        <p className={s.tenPhan}>{tenPhan}</p>
        {thi ? <p className={s.dongHo} data-gap={(man !== 'cho' && con < 5 * 60_000) || undefined}><span className="sr-only">{tx.conLai} </span>{hienGio(man === 'cho' ? k.phut * 60_000 : con)}</p> : <p className={s.dongHo}>{tx.soLuyen}</p>}
      </header>
      <div className={s.tien} aria-hidden><i style={{ width: `${(k.cau.length - chuaLam(p, k)) / k.cau.length * 100}%` }} /></div>

      <div className={s.than} ref={cuon}>
        {p.khongLuu && <p className={s.bao} role="status">{tx.khongLuuHetLuot}</p>}
        {man === 'cho' ? (
          <section className={s.giua}>
            {vuaHet && <p className={s.bao} role="status">{tx.hetGio}</p>}
            <p className={s.nhac}>{tx.phanToi}</p>
            <h1 ref={dau0} tabIndex={-1}>{tenPhan}</h1>
            <p className={s.dan}>{tx.cau(k.cau.length)}{thi ? `, ${tx.phut(k.phut)}` : ''}</p>
            {thi && <p className={s.dan}>{tx.nghiPhan}</p>}
            <button type="button" className={s.nutChinh} onClick={() => { setVuaHet(false); setMan('cau'); }}>{tx.batDauPhan}</button>
          </section>
        ) : man === 'soat' ? (
          <section className={s.giua}>
            <h1 ref={dau0} tabIndex={-1}>{tx.xemPhan}</h1>
            <p className={s.dan}>{tx.chuaLam(chuaLam(p, k))} {tx.coDau(soDau)}</p>
            <Luoi khoi={k} p={p} onChon={den} />
            {!cuoiCung && thi && <p className={s.dan}>{tx.quaPhanMo}</p>}
            <div className={s.hang}>
              <button type="button" className={s.nutChinh} onClick={() => quaKhoi(false)}>{!cuoiCung ? tx.quaPhan : thi ? tx.nopBai : tx.xemKetQua}</button>
              <button type="button" className={s.nutPhu} onClick={() => den(p.cau)}>{tx.quayLaiLam}</button>
            </div>
          </section>
        ) : (
          <section className={s.khungCau}>
            <h1 ref={dau0} tabIndex={-1} className={s.soCau}>{tx.cauThu(p.cau + 1, k.cau.length)}</h1>
            <CauHoi key={c.cau.id} c={c} nn={de.nn} tl={p.traLoi[c.cau.id]} xep={p.xep[c.cau.id]} cheDo={p.cheDo} luot={kn ? p.nghe[kn] : undefined}
              khoa={daXem} hien={daXem} onChon={datTraLoi} onDien={(x) => datTraLoi(x.trim() ? x : undefined)} onXep={(t) => setP((o) => xepManh(o, c.cau.id, c.cau.manh ?? [], t))} onLuot={datNghe} />
            {!thi && !daXem && <button type="button" className={s.nutPhu} onClick={() => setP((o) => ({ ...o, daXem: [...o.daXem, c.cau.id] }))}>{tx.xemDapAn}</button>}
          </section>
        )}
      </div>

      {man === 'cau' && (
        <footer className={s.duoi}>
          <button type="button" className={s.nutPhu} disabled={p.cau === 0} onClick={() => den(p.cau - 1)} aria-label={tx.truoc}><ArrowLeft size={20} aria-hidden /><span className={s.anHep}>{tx.truoc}</span></button>
          <button type="button" className={s.nutPhu} aria-pressed={co} onClick={doiDau} aria-label={co ? tx.boDau : tx.danhDau}><Flag size={20} aria-hidden fill={co ? 'currentColor' : 'none'} /><span className={s.anHep}>{co ? tx.boDau : tx.danhDau}</span></button>
          <button type="button" className={s.nutPhu} onClick={() => setHop('luoi')} aria-label={tx.cacCau}><LayoutGrid size={20} aria-hidden /><span className={s.anHep}>{tx.cacCau}</span></button>
          {p.cau < k.cau.length - 1
            ? <button type="button" className={s.nutChinh} onClick={() => den(p.cau + 1)}>{tx.tiep} <ArrowRight size={20} aria-hidden /></button>
            : <button type="button" className={s.nutChinh} onClick={soat}>{tx.nopPhan}</button>}
        </footer>
      )}

      {hop === 'luoi' && (
        <Hop tieuDe={tenPhan} dong={tx.dong} onDong={() => setHop(null)}>
          <Luoi khoi={k} p={p} onChon={den} />
          <Phu>{tx.ghiChuLuoi}</Phu>
          <button type="button" className={s.nutPhu} onClick={soat}>{tx.xemPhan}</button>
        </Hop>
      )}
      {hop === 'thoat' && (
        <Hop tieuDe={tx.thoatHoi} dong={tx.oLai} onDong={() => setHop(null)}>
          <Phu>{tx.thoatMo}</Phu>
          <button type="button" className={s.nutChinh} onClick={() => { luu(); stopAudio(); onThoat(); }}>{tx.thoatLuu}</button>
          <button type="button" className={s.nutPhu} onClick={() => setHop(null)}>{tx.oLai}</button>
          <button type="button" className={s.chuNut} onClick={bo}>{tx.xacBo}</button>
        </Hop>
      )}
    </div>
  );
}

function Luoi({ khoi, p, onChon }: { khoi: ReturnType<typeof chiaKhoi>[number]; p: Phien; onChon: (i: number) => void }) {
  const tx = useChu(CHU_THI);
  return (
    <ol className={s.luoi}>
      {khoi.cau.map((x, i) => {
        const co = p.danhDau.includes(x.cau.id), da = daTraLoi(p.traLoi[x.cau.id]);
        return (
          <li key={x.cau.id}>
            <button type="button" onClick={() => onChon(i)} data-da={da || undefined} data-co={co || undefined} aria-current={i === p.cau ? 'step' : undefined}
              aria-label={`${tx.cauThu(i + 1, khoi.cau.length)}${da ? '' : `, ${tx.chuaTraLoi}`}${co ? `, ${tx.danhDau}` : ''}`}>{i + 1}</button>
          </li>
        );
      })}
    </ol>
  );
}
