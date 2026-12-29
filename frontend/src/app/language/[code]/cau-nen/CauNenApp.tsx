'use client';

/**
 * 🧱 "1000 câu nền — dịch 2 chiều" (28/11/2026) — 30 ngày, ≥ 1000 câu Việt ↔ Anh cho người mất gốc.
 *
 * Một trang, ba màn (chuỗi truy vấn đọc/ghi qua moiTruong ⇒ chạy cả trong app desktop):
 *   (không gì)       tổng quan: chuỗi ngày, XP, đã thuộc x/1000, lưới 30 ngày, "Ôn hôm nay"
 *   ?ngay=N[&buoc=]  một ngày: 9 bước (khung → từ vựng → nghe → Việt→Anh → Anh→Việt → hội thoại → viết tay → ôn → kiểm tra)
 *   ?ngay=N&in=1     bản in / xem gọn để đặt cạnh iPad khi viết tay
 *   ?on=1            ôn mọi câu đến hạn của cả lộ trình
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { baoHoc } from '@/components/cuongmini/gan/baoHoc';
import Link from 'next/link';
import { ArrowLeft, Flame, Zap, CheckCircle2, RotateCcw, Play } from 'lucide-react';
import { setDefaultVoice, stopAudio } from '@/components/sach-hoc/audio';
import { docTruyVan, ghiTruyVan } from '@/components/sach-hoc/moiTruong';
import { useLangUser } from '@/components/language/primitives';
import { MUC_LUC, TONG_CAU } from './muc-luc';
import { khungNgay, tenNgay } from './tenNgay';
import { layNgay } from './du-lieu';
import { useTienDoCauNen, tachId, type Buoc } from './useTienDoCauNen';
import { PhienLuyen, type MucLuyen } from './PhienLuyen';
import { PhanKhung, PhanTuVung, PhanNghe, PhanHoiThoai, PhanVietTay, BanIn } from './PhanNgay';
import { Anh } from './Chu';
import { xao, hatTu, homNay, denHan } from './onLap';
import type { NgayCauNen, Cau } from './kieu';
import { AoTieng } from '@/components/language/ao/AoTieng';
import s from './caunen.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU, type Lg } from './chuGiaoDien';

type View = { t: 'tong' } | { t: 'ngay'; n: number; buoc: BuocUi } | { t: 'in'; n: number } | { t: 'on' };
type BuocUi = 'khung' | 'tu' | 'nghe' | 'viet' | 'hieu' | 'hoi' | 'tay' | 'on' | 'kiem';
const BUOC = (lg: Lg): { k: BuocUi; ten: string; luu?: Buoc }[] => ([
  { k: 'khung', ten: CHU[lg].bKhung, luu: 'khung' },
  { k: 'tu', ten: CHU[lg].bTu },
  { k: 'nghe', ten: CHU[lg].bNghe, luu: 'nghe' },
  { k: 'viet', ten: CHU[lg].bViAnh, luu: 'viet' },
  { k: 'hieu', ten: CHU[lg].bAnhVi, luu: 'hieu' },
  { k: 'hoi', ten: CHU[lg].bHoi },
  { k: 'tay', ten: CHU[lg].bTay },
  { k: 'on', ten: CHU[lg].bOn, luu: 'on' },
  { k: 'kiem', ten: CHU[lg].bKiem, luu: 'kiem' },
]);
const BUOC_LUU: Buoc[] = ['khung', 'nghe', 'viet', 'hieu', 'on', 'kiem'];

/** Màu theo chặng 5 ngày. */
const TEN_CHANG = (lg: Lg) => ([CHU[lg].c1, CHU[lg].c2, CHU[lg].c3, CHU[lg].c4, CHU[lg].c5, CHU[lg].c6]);

function viewTuUrl(): View {
  const q = docTruyVan();
  const n = Number(q.get('ngay'));
  if (q.get('on') === '1') return { t: 'on' };
  if (n >= 1 && n <= MUC_LUC.length) {
    if (q.get('in') === '1') return { t: 'in', n };
    const b = q.get('buoc') as BuocUi | null;
    return { t: 'ngay', n, buoc: b && BUOC('vi').some((x) => x.k === b) ? b : 'khung' };
  }
  return { t: 'tong' };
}

export default function CauNenApp() {
  const { isAuthenticated } = useLangUser();
  const td = useTienDoCauNen(isAuthenticated);
  const [view, setView] = useState<View>({ t: 'tong' });
  useEffect(() => { setDefaultVoice('us-nu'); setView(viewTuUrl()); }, []);
  const di = useCallback((v: View) => {
    stopAudio();
    setView(v);
    ghiTruyVan((q) => {
      ['ngay', 'buoc', 'in', 'on'].forEach((k) => q.delete(k));
      if (v.t === 'ngay') { q.set('ngay', String(v.n)); if (v.buoc !== 'khung') q.set('buoc', v.buoc); }
      if (v.t === 'in') { q.set('ngay', String(v.n)); q.set('in', '1'); }
      if (v.t === 'on') q.set('on', '1');
    });
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <AoTieng code="en">
    <div className={s.root}>
      {view.t === 'tong' && <TongQuan td={td} di={di} />}
      {view.t === 'ngay' && <ManNgay n={view.n} buoc={view.buoc} td={td} di={di} />}
      {view.t === 'in' && <ManIn n={view.n} di={di} />}
      {view.t === 'on' && <ManOnTong td={td} di={di} />}
    </div>
    </AoTieng>
  );
}

type TD = ReturnType<typeof useTienDoCauNen>;

/* ── Tổng quan ── */
function TongQuan({ td, di }: { td: TD; di: (v: View) => void }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const tk = td.thongKe;
  const tiep = MUC_LUC.find((m) => !td.ngay[m.n]?.xong)?.n ?? MUC_LUC.length;
  const pct = Math.round((tk.thuoc / TONG_CAU) * 100);
  return (
    <div className={s.wrap}>
      <div className={s.hero}>
        <div className={s.heroTop}>
          <Anh anh="speaking-head" alt="" className={s.heroImg} />
          <div>
            <div className={s.heroKicker}>{tx.nhanDau(TONG_CAU)}</div>
            <h1 className={s.heroTitle}>{tx.tieuDe}</h1>
            <div className={s.heroSub}>{tx.moTa}</div>
          </div>
        </div>
        <div className={s.hud}>
          <span className={s.hudItem}><Flame size={17} /> {tk.chuoi} <small>{tx.ngayLien}</small></span>
          <span className={s.hudItem}><Zap size={17} /> {tk.xp} <small>XP</small></span>
          <span className={s.hudItem}><CheckCircle2 size={17} /> {tk.xong}/30 <small>{tx.ngayQua}</small></span>
          <span className={s.hudItem}>🗂️ {tk.gap} <small>{tx.cauDaGap}</small></span>
        </div>
        <div className={s.bigBar}><i style={{ width: `${Math.max(1, pct)}%` }} /></div>
        <div className={s.bigBarLabel}><span>{tx.daThuoc}{' '}<b>{tk.thuoc}</b>{' '}{tx.tren(TONG_CAU)}</span><span>{pct}%</span></div>
      </div>
      <div className={s.ctaRow}>
        <button type="button" className={s.cta} onClick={() => di({ t: 'ngay', n: tiep, buoc: 'khung' })}><Play size={16} /> {tk.gap ? tx.hocTiep : tx.batDau}{' '}{tx.ngayTiep(tiep)}</button>
        <button type="button" className={s.ctaGhost} disabled={!tk.canOn.length} onClick={() => di({ t: 'on' })}><RotateCcw size={16} />{' '}{tx.onHomNaySo(tk.canOn.length)}</button>
      </div>
      <div className={s.muted}>
        {tk.hocHomNay ? tx.daHocNay : tx.chuaHocNay}{' '}{tx.giaiThichThuoc}</div>

      {TEN_CHANG(lg).map((ten, c) => {
        const ds = MUC_LUC.slice(c * 5, c * 5 + 5);
        return (
          <div key={c} className={s.chang}>
            <div className={s.changHead}><span className={s.changDot} /><span className={s.changTen}>{ten}</span><span className={s.changMo}>{tx.ngayTu(c * 5 + 1, c * 5 + 5)}</span></div>
            <div className={s.grid}>
              {ds.map((m) => {
                const x = td.ngay[m.n];
                const buoc = (x?.buoc ?? []).filter((b) => BUOC_LUU.includes(b)).length;
                return (
                  <button key={m.n} type="button" className={`${s.dayCard} ${m.n === tiep ? s.dayNow : ''}`} onClick={() => di({ t: 'ngay', n: m.n, buoc: 'khung' })}>
                    <span className={s.dayNum}>{tx.ngay(m.n)}</span>
                    <Anh anh={m.anh} alt="" className={s.dayImg} />
                    <span className={s.dayTen}>{tenNgay(lg, m)}</span>
                    <span className={s.dayKhung}>{khungNgay(lg, m)}</span>
                    <span className={s.dayFoot}>
                      {m.on && <span className={s.tagOn}>{tx.on}</span>}
                      {x?.xong ? <span className={s.tick}>✓ {x.kiem}%</span> : <><span className={s.miniBar}><i style={{ width: `${(buoc / BUOC_LUU.length) * 100}%` }} /></span><span>{buoc}/{BUOC_LUU.length}</span></>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <div className={s.secTitle}>{tx.cachHoc}</div>
      <ul className={s.list}>
        <li><b>{tx.moiNgay}</b>{tx.h1}{' '}<b>{tx.h1b}</b>{' '}{tx.h1c}</li>
        <li><b>{tx.viAnh}</b>{tx.h2}</li>
        <li><b>{tx.onHomNay}</b>{' '}{tx.h3}</li>
        <li><b>{tx.vietTay}</b>{' '}{tx.h4}</li>
        <li>{tx.h5}{' '}<b>{tx.h5b}</b>{tx.h5c}</li>
      </ul>
    </div>
  );
}

/* ── Một ngày ── */
function useNgay(n: number) {
  const [ngay, setNgay] = useState<NgayCauNen | null | undefined>(undefined);
  const [loi, setLoi] = useState(false);
  const [thu, setThu] = useState(0);
  useEffect(() => {
    let song = true;
    setNgay(undefined); setLoi(false);
    layNgay(n).then((d) => { if (song) setNgay(d); }, () => { if (song) setLoi(true); });
    return () => { song = false; };
  }, [n, thu]);
  return { ngay, loi, thuLai: () => setThu((x) => x + 1) };
}

function ManNgay({ n, buoc, td, di }: { n: number; buoc: BuocUi; td: TD; di: (v: View) => void }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const { ngay, loi, thuLai } = useNgay(n);
  const m = MUC_LUC[n - 1];
  const daXong = new Set(td.ngay[n]?.buoc ?? []);
  const sang = (b: BuocUi) => di({ t: 'ngay', n, buoc: b });
  const xongRoi = (luu: Buoc | undefined, tiep: BuocUi) => { if (luu) td.xongBuoc(n, luu); sang(tiep); };
  const trongNgay = td.ngay[n];

  return (
    <div className={s.wrap}>
      <button type="button" className={s.back} onClick={() => di({ t: 'tong' })}><ArrowLeft size={15} />{' '}{tx.loTrinh}</button>
      <div className={s.dayHero}>
        <div className={s.heroTop}>
          <Anh anh={m.anh} alt="" className={s.heroImg} />
          <div>
            <div className={s.heroKicker}>{tx.ngay30(n)}{m.on ? tx.ngayOnSau : ''}{' '}{tx.soCau(m.soCau)}</div>
            <h1 className={s.heroTitle}>{tenNgay(lg, m)}</h1>
            <div className={s.heroSub}>{lg === 'en' ? khungNgay(lg, m) : ngay?.mucTieu ?? m.khung}</div>
            {lg === 'en' && <div className={s.heroSub}>{tx.giaiThichVi}</div>}
          </div>
        </div>
        <div className={s.hud}>
          <span className={s.hudItem}><Flame size={16} /> {td.thongKe.chuoi}</span>
          <span className={s.hudItem}><Zap size={16} /> {td.thongKe.xp} XP</span>
          {trongNgay?.kiem != null && <span className={s.hudItem}>🏁 {trongNgay.kiem}%{trongNgay.xong ? ' ✓' : ''}</span>}
        </div>
      </div>
      <nav className={s.steps} aria-label={tx.cacBuoc}>
        {BUOC(lg).map((b) => (
          <button key={b.k} type="button" className={`${s.step} ${buoc === b.k ? s.stepOn : ''}`} onClick={() => sang(b.k)} aria-current={buoc === b.k}>
            {b.ten}{b.luu && daXong.has(b.luu) ? <span className={s.stepOk}>✓</span> : null}
          </button>
        ))}
      </nav>
      {ngay === undefined && !loi && <div className={s.card}><div className={s.muted}>{tx.dangTaiNgay(n)}</div></div>}
      {loi && <div className={s.card}>{tx.loiTaiNgay(n)}{' '}<button type="button" className={s.chipBtn} onClick={thuLai}>{tx.thuLai}</button></div>}
      {ngay === null && <div className={s.card}><div className={s.cardTitle}>{tx.dangSoan(n)}</div><div className={s.muted}>{tx.dangSoanMo}</div></div>}
      {ngay && (
        <>
          {buoc === 'khung' && <PhanKhung ngay={ngay} onTiep={() => xongRoi('khung', 'tu')} />}
          {buoc === 'tu' && <PhanTuVung ngay={ngay} onTiep={() => sang('nghe')} />}
          {buoc === 'nghe' && <PhanNghe ngay={ngay} onTiep={() => xongRoi('nghe', 'viet')} />}
          {buoc === 'viet' && (
            <>
              <div className={s.cardSub}>{tx.dichMo(ngay.cau.length)}</div>
              <PhienLuyen ds={ngay.cau.map((cau) => ({ cau, kieu: 've' }))} kho={ngay.cau} tieuDe={tx.viAnh} onTraLoi={td.traLoi} onXong={() => xongRoi('viet', 'hieu')} nhan={tx.sangAnhVi} />
            </>
          )}
          {buoc === 'hieu' && (
            <>
              <div className={s.cardSub}>{tx.anhViMo}</div>
              <PhienLuyen ds={xao(ngay.cau, hatTu(`ev${n}`)).map((cau) => ({ cau, kieu: 'ev' }))} kho={ngay.cau} tieuDe={tx.anhVi} onTraLoi={td.traLoi} onXong={() => xongRoi('hieu', 'hoi')} nhan={tx.sangHoi} />
            </>
          )}
          {buoc === 'hoi' && <PhanHoiThoai ngay={ngay} onTraLoi={td.traLoi} onTiep={() => sang('tay')} />}
          {buoc === 'tay' && <PhanVietTay ngay={ngay} onTraLoi={td.traLoi} onIn={() => di({ t: 'in', n })} onTiep={() => sang('on')} />}
          {buoc === 'on' && <PhanOn ngay={ngay} td={td} onXong={() => xongRoi('on', 'kiem')} />}
          {buoc === 'kiem' && <PhanKiem ngay={ngay} td={td} di={di} />}
        </>
      )}
    </div>
  );
}

/** Câu sai + câu của 1, 3, 7 ngày trước (đúng lịch hứa) + câu đến hạn — tối đa 16. */
function PhanOn({ ngay, td, onXong }: { ngay: NgayCauNen; td: TD; onXong: () => void }) {
  const tx = CHU[useTranslation().locale];
  const [ds, setDs] = useState<MucLuyen[] | null>(null);
  const [kho, setKho] = useState<Cau[]>(ngay.cau);
  useEffect(() => {
    let song = true;
    const n = ngay.n;
    const truoc = [n - 1, n - 3, n - 7].filter((x) => x >= 1);
    Promise.all(truoc.map((x) => layNgay(x).catch(() => null))).then((cac) => {
      if (!song) return;
      const hom = homNay();
      const tatCa = [ngay, ...cac.filter((x): x is NgayCauNen => !!x)];
      const theoId = new Map(tatCa.flatMap((d) => d.cau.map((c) => [c.id, c] as const)));
      const chon = new Map<string, Cau>();
      // 1) Câu sai còn ở hộp 0 + câu đến hạn (trong các ngày đã nạp).
      for (const [id, t] of Object.entries(td.the)) {
        const c = theoId.get(id);
        if (c && ((t.h === 0 && t.s > 0) || denHan(t, hom))) chon.set(id, c);
      }
      // 2) 4 câu mỗi ngày N−1, N−3, N−7.
      for (const d of tatCa.slice(1)) for (const c of xao(d.cau, hatTu(`${hom}-${d.n}`)).slice(0, 4)) chon.set(c.id, c);
      let ra = [...chon.values()].slice(0, 16);
      if (!ra.length) ra = xao(ngay.cau, hatTu(`${hom}-tu-on`)).slice(0, 8);
      setKho(tatCa.flatMap((d) => d.cau));
      setDs(xao(ra, hatTu(hom)).map((cau, i) => ({ cau, kieu: i % 4 === 3 ? 'ev' : 've' })));
    });
    return () => { song = false; };
    // td.the chỉ cần lúc dựng danh sách — không dựng lại mỗi lần trả lời.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ngay]);
  if (!ds) return <div className={s.card}><div className={s.muted}>{tx.dangGom}</div></div>;
  return (
    <>
      <div className={s.cardSub}>{ngay.n === 1 ? tx.onDau : tx.onMo}</div>
      <PhienLuyen ds={ds} kho={kho} tieuDe={tx.onLap} onTraLoi={td.traLoi} onXong={onXong} nhan={tx.sangKiem} />
    </>
  );
}

function PhanKiem({ ngay, td, di }: { ngay: NgayCauNen; td: TD; di: (v: View) => void }) {
  const tx = CHU[useTranslation().locale];
  const [lan, setLan] = useState(0);
  const [kq, setKq] = useState<number | null>(null);
  const ds = useMemo<MucLuyen[]>(() => {
    const tron = xao(ngay.cau, hatTu(`kiem-${ngay.n}-${lan}-${homNay()}`)).slice(0, 10);
    return tron.map((cau, i) => ({ cau, kieu: i < 6 ? 've' : 'ev' }));
  }, [ngay, lan]);
  if (kq != null) {
    const qua = kq >= 80;
    return (
      <div className={`${s.qCard} ${s.done}`}>
        <Anh anh={qua ? 'party-popper' : 'flexed-biceps'} alt="" className={s.doneImg} />
        <div className={s.doneBig}>{kq}%</div>
        <div style={{ fontWeight: 800, fontSize: 18 }}>{qua ? tx.quaNgay(ngay.n) : tx.chuaDu}</div>
        <div className={s.muted}>{qua ? tx.congXp : tx.onLaiRoi}</div>
        <div className={s.qActions} style={{ justifyContent: 'center' }}>
          <button type="button" className={s.btnGhost} onClick={() => { setKq(null); setLan((x) => x + 1); }}><RotateCcw size={15} />{' '}{tx.kiemLai}</button>
          {qua && ngay.n < 30 && <button type="button" className={s.btn} onClick={() => di({ t: 'ngay', n: ngay.n + 1, buoc: 'khung' })}>{tx.sangNgay(ngay.n + 1)}</button>}
          <button type="button" className={s.btnGhost} onClick={() => di({ t: 'tong' })}>{tx.veLoTrinh}</button>
        </div>
      </div>
    );
  }
  return (
    <>
      <div className={s.cardSub}>{tx.kiemMo}</div>
      <PhienLuyen key={lan} ds={ds} kho={ngay.cau} tieuDe={tx.kiemNgay(ngay.n)} choGhep={false} onTraLoi={td.traLoi}
        onXong={(d, t) => { const p = Math.round((d / t) * 100); td.ghiKiem(ngay.n, p); setKq(p); if (p >= 80) baoHoc('xongChuong'); }} nhan={tx.xemKq} />
    </>
  );
}

function ManIn({ n, di }: { n: number; di: (v: View) => void }) {
  const tx = CHU[useTranslation().locale];
  const { ngay } = useNgay(n);
  return (
    <div className={s.print}>
      {ngay ? <BanIn ngay={ngay} onVe={() => di({ t: 'ngay', n, buoc: 'tay' })} /> : <div className={s.printPage}>{ngay === null ? tx.chuaSoan : tx.dangTai}</div>}
    </div>
  );
}

/** Ôn mọi câu đến hạn của cả lộ trình (tối đa 20 / lượt). */
function ManOnTong({ td, di }: { td: TD; di: (v: View) => void }) {
  const tx = CHU[useTranslation().locale];
  const [ds, setDs] = useState<MucLuyen[] | null>(null);
  const [kho, setKho] = useState<Cau[]>([]);
  useEffect(() => {
    let song = true;
    const ids = td.thongKe.canOn.slice(0, 20);
    const ngays = [...new Set(ids.map((id) => tachId(id)[0]).filter(Boolean))];
    Promise.all(ngays.map((x) => layNgay(x).catch(() => null))).then((cac) => {
      if (!song) return;
      const tat = cac.filter((x): x is NgayCauNen => !!x).flatMap((d) => d.cau);
      const theo = new Map(tat.map((c) => [c.id, c]));
      setKho(tat);
      setDs(xao(ids.map((id) => theo.get(id)).filter((c): c is Cau => !!c), hatTu(homNay())).map((cau, i) => ({ cau, kieu: i % 4 === 3 ? 'ev' : 've' })));
    });
    return () => { song = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className={s.wrap}>
      <button type="button" className={s.back} onClick={() => di({ t: 'tong' })}><ArrowLeft size={15} />{' '}{tx.loTrinh}</button>
      <div className={s.dayHero}>
        <div className={s.heroKicker}>{tx.onNgat}</div>
        <h1 className={s.heroTitle}>{tx.onHomNayT}</h1>
        <div className={s.heroSub}>{tx.onTongMo}</div>
      </div>
      <div style={{ height: 16 }} />
      {!ds ? <div className={s.card}><div className={s.muted}>{tx.dangGomCau}</div></div>
        : <PhienLuyen ds={ds} kho={kho} tieuDe={tx.onHomNayT} onTraLoi={td.traLoi} onXong={() => di({ t: 'tong' })} nhan={tx.veLoTrinh} />}
    </div>
  );
}
