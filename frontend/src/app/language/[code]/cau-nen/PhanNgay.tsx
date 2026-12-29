'use client';

/**
 * Các phần của MỘT ngày "1000 câu nền": 📘 Khung câu & ngữ pháp · 🖼️ Từ vựng · 🎧 Nghe & nhắc ·
 * 💬 Hội thoại & trò chơi · ✍️ Viết tay · 📄 Bản in. (Việt→Anh, Anh→Việt, Ôn, Kiểm tra dùng PhienLuyen.)
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { baoHoc } from '@/components/cuongmini/gan/baoHoc';
import { Play, Square, Eye, EyeOff, Printer, Timer, ArrowRight, Check, X } from 'lucide-react';
import { Blocks } from '@/components/sach-hoc/Blocks';
import { play, stopAudio } from '@/components/sach-hoc/audio';
import { CauNghe, NoiTheo, doc, GIONG } from './CauNghe';
import { Chu, Anh } from './Chu';
import { PhienLuyen } from './PhienLuyen';
import { xao, hatTu } from './onLap';
import type { NgayCauNen, TuVung, Cau } from './kieu';
import s from './caunen.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU } from './chuGiaoDien';
import { tenNgay } from './tenNgay';

const NutTiep = ({ nhan, onClick }: { nhan: string; onClick: () => void }) => (
  <div className={s.qActions} style={{ justifyContent: 'flex-end' }}>
    <button type="button" className={s.btn} onClick={onClick}>{nhan} <ArrowRight size={16} /></button>
  </div>
);

/* ── 📘 Khung câu & ngữ pháp ── */
export function PhanKhung({ ngay, onTiep }: { ngay: NgayCauNen; onTiep: () => void }) {
  const tx = CHU[useTranslation().locale];
  const b = ngay.bai;
  return (
    <>
      <div className={s.card}>
        <div className={s.cardTitle}>{tx.khungNay}</div>
        <ul className={s.list}>{b.y.map((x, i) => <li key={i}><Chu text={x} /></li>)}</ul>
        {b.khung.map((k, i) => (
          <div key={i} className={s.formula}><b>{k.mau}</b><span>{k.vi}</span></div>
        ))}
      </div>
      <div className={s.card}>
        <div className={s.cardTitle}>{tx.vietNghi}</div>
        <div className={s.cardSub}>{tx.vietNghiMo}</div>
        {b.soSanh.map((x, i) => (
          <div key={i} className={s.cmpRow}>
            <div className={`${s.cmpCell} ${s.cmpVi}`}><span className={s.cmpLab}>{tx.cotViet}</span>{x.vi}</div>
            <div className={`${s.cmpCell} ${s.cmpSai}`}><span className={s.cmpLab}>{tx.cotTungChu}</span><s>{x.tungChu}</s></div>
            <button type="button" className={`${s.cmpCell} ${s.cmpDung}`} style={{ textAlign: 'left', border: 0, cursor: 'pointer', font: 'inherit', color: 'inherit' }} onClick={() => doc(x.en)}>
              <span className={s.cmpLab}>{tx.cotAnh}</span><b>{x.en}</b>
            </button>
            <div className={s.cmpWhy}>👉 <Chu text={x.viSao} /></div>
          </div>
        ))}
      </div>
      {ngay.nguPhap?.length ? (
        <div className={s.card}>
          <div className={s.cardTitle}>{tx.nguPhap}</div>
          <Blocks blocks={ngay.nguPhap} />
        </div>
      ) : null}
      <div className={s.card}>
        <div className={s.cardTitle}>{tx.viDu}</div>
        {b.viDu.map((x, i) => <CauNghe key={i} en={x.en} vi={x.vi} />)}
        {b.meo?.length ? (
          <div className={s.formula} style={{ display: 'block', marginTop: 14 }}>
            <div style={{ fontWeight: 800, marginBottom: 4 }}>{tx.meo}</div>
            <ul className={s.list}>{b.meo.map((x, i) => <li key={i}><Chu text={x} /></li>)}</ul>
          </div>
        ) : null}
      </div>
      <NutTiep nhan={tx.sangTu} onClick={onTiep} />
    </>
  );
}

/* ── 🖼️ Từ vựng ── */
function TheTu({ t, che }: { t: TuVung; che: 'khong' | 'nghia' | 'tu' }) {
  const tx = CHU[useTranslation().locale];
  const [noi, setNoi] = useState(false);
  return (
    <div className={s.vCard} role="group" aria-label={t.w}>
      <button type="button" className={s.vImgBox} style={{ border: 0, cursor: 'pointer' }} onClick={() => doc(t.w)} aria-label={tx.ngheCau(t.w)}>
        <Anh anh={t.anh} alt={t.w} className={s.vImg} oChu={s.vChu} />
      </button>
      <button type="button" className={s.vW} style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', color: 'inherit', textAlign: 'left' }} onClick={() => doc(t.w)}>
        <span className={che === 'tu' ? s.vHide : undefined}>{t.w}</span> <span className={s.vLoai}>{t.loai}</span>
      </button>
      <div className={`${s.vVi} ${che === 'nghia' ? s.vHide : ''}`}>{t.vi}</div>
      <button type="button" className={s.vEx} style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', textAlign: 'left' }} onClick={() => doc(t.ex)}>
        🔊 <span className={che === 'tu' ? s.vHide : undefined}>{t.ex}</span><br /><span className={che === 'nghia' ? s.vHide : undefined}>{t.exVi}</span>
      </button>
      <div className={s.cauTools}>
        <button type="button" className={s.chipBtn} onClick={() => doc(t.ex, true)}>{tx.chamRua}</button>
        <button type="button" className={s.chipBtn} onClick={() => setNoi((x) => !x)}>{tx.noiTheoMic}</button>
      </div>
      {noi && <NoiTheo text={t.ex} />}
    </div>
  );
}

/** Trò chơi nhỏ: nhìn ảnh / nghe ⇒ chọn đúng từ. */
function DoanTu({ ds }: { ds: TuVung[] }) {
  const tx = CHU[useTranslation().locale];
  const thu = useMemo(() => xao(ds, hatTu(ds.map((x) => x.w).join())).slice(0, Math.min(8, ds.length)), [ds]);
  const [i, setI] = useState(0);
  const [chon, setChon] = useState<string | null>(null);
  const [diem, setDiem] = useState(0);
  const t = thu[i];
  const opts = useMemo(() => (t ? xao([t, ...xao(ds.filter((x) => x.w !== t.w), hatTu(t.w)).slice(0, 3)], hatTu(`${t.w}o`)) : []), [t, ds]);
  useEffect(() => { if (t) doc(t.w); }, [t]);
  if (!t) return (
    <div className={s.done}>
      <div className={s.doneBig}>{diem}/{thu.length}</div>
      <div className={s.muted}>{tx.doanXong}</div>
      <button type="button" className={s.btnGhost} style={{ marginTop: 10 }} onClick={() => { setI(0); setDiem(0); setChon(null); }}>{tx.choiLai}</button>
    </div>
  );
  return (
    <div>
      <div className={s.sessTop}><div className={s.sessBar}><i style={{ width: `${(i / thu.length) * 100}%` }} /></div><span className={s.muted}>{i + 1}/{thu.length}</span></div>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <button type="button" className={s.vImgBox} style={{ width: 120, height: 110, border: 0, cursor: 'pointer' }} onClick={() => doc(t.w)}>
          <Anh anh={t.anh} alt={t.vi} className={s.vImg} oChu={s.vChu} />
        </button>
        <div><div className={s.qLabel}>{tx.nhinAnh}</div><div style={{ fontSize: 18, fontWeight: 700 }}>{t.vi}</div></div>
      </div>
      <div className={s.opts} style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        {opts.map((o) => (
          <button key={o.w} type="button" disabled={!!chon} className={`${s.opt} ${chon ? (o.w === t.w ? s.optGood : o.w === chon ? s.optBad : '') : ''}`}
            onClick={() => { setChon(o.w); baoHoc(o.w === t.w ? 'dung' : 'sai', { cau: t.w }); if (o.w === t.w) setDiem((d) => d + 1); doc(t.w); }}>{o.w}</button>
        ))}
      </div>
      {chon && <NutTiep nhan={tx.tiep} onClick={() => { setChon(null); setI((x) => x + 1); }} />}
    </div>
  );
}

export function PhanTuVung({ ngay, onTiep }: { ngay: NgayCauNen; onTiep: () => void }) {
  const tx = CHU[useTranslation().locale];
  const [che, setChe] = useState<'khong' | 'nghia' | 'tu'>('khong');
  const [choi, setChoi] = useState(false);
  const ds = ngay.tuVung ?? [];
  if (!ds.length) return <><div className={s.card}><div className={s.muted}>{tx.dungLaiTu}</div></div><NutTiep nhan={tx.sangNghe} onClick={onTiep} /></>;
  return (
    <>
      <div className={s.card}>
        <div className={s.cardTitle}>{tx.tuCuaNgay(ds.length)}</div>
        <div className={s.cardSub}>{tx.tuCuaNgayMo}</div>
        <div className={s.modeRow}>
          {(['khong', 'nghia', 'tu'] as const).map((k) => (
            <button key={k} type="button" className={`${s.modeBtn} ${che === k ? s.modeBtnOn : ''}`} onClick={() => setChe(k)}>
              {k === 'khong' ? <><Eye size={14} />{' '}{tx.hienHet}</> : k === 'nghia' ? <><EyeOff size={14} />{' '}{tx.cheNghia}</> : <><EyeOff size={14} />{' '}{tx.cheAnh}</>}
            </button>
          ))}
          <button type="button" className={`${s.modeBtn} ${choi ? s.modeBtnOn : ''}`} onClick={() => setChoi((x) => !x)}>{tx.doanTu}</button>
        </div>
        {choi ? <DoanTu ds={ds} /> : <div className={s.vocabGrid}>{ds.map((t) => <TheTu key={t.w} t={t} che={che} />)}</div>}
      </div>
      <NutTiep nhan={tx.sangNghe} onClick={onTiep} />
    </>
  );
}

/* ── 🎧 Nghe & nhắc lại (shadowing) ── */
export function PhanNghe({ ngay, onTiep }: { ngay: NgayCauNen; onTiep: () => void }) {
  const tx = CHU[useTranslation().locale];
  const [che, setChe] = useState<'khong' | 'vi' | 'en'>('khong');
  const [dang, setDang] = useState(-1);
  const [chay, setChay] = useState(false);
  const [cham, setCham] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const phatHet = () => {
    if (chay) { stopAudio(); setChay(false); setDang(-1); return; }
    // Mỗi câu đọc HAI lần, nghỉ đủ dài để người học nhắc lại thành tiếng (shadowing).
    const clips = ngay.cau.flatMap((c) => [{ text: c.en, voice: GIONG, toc: cham ? 0.7 : 0.95, congKhai: true }, { text: c.en, voice: GIONG, toc: cham ? 0.7 : 0.95, congKhai: true }]);
    play(clips, () => { setChay(false); setDang(-1); }, {
      gapMs: 2600,
      onClip: (k) => {
        const i = Math.floor(k / 2);
        setDang(i);
        ref.current?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      },
    });
    setChay(true);
  };
  return (
    <>
      <div className={s.card}>
        <div className={s.cardTitle}>{tx.ngheNhac}</div>
        <div className={s.cardSub}>{tx.shadow1}{' '}<b>{tx.phatCaBai}</b>{' '}{tx.shadow2}{' '}<b>{tx.noiTo}</b>{' '}{tx.shadow3}{' '}<b>{tx.noiTheo}</b>{' '}{tx.shadow4}</div>
        <div className={s.modeRow}>
          <button type="button" className={`${s.modeBtn} ${chay ? s.modeBtnOn : ''}`} onClick={phatHet}>{chay ? <><Square size={14} />{' '}{tx.dung}</> : <><Play size={14} />{' '}{tx.phatCaBai}</>}</button>
          <button type="button" className={`${s.modeBtn} ${cham ? s.modeBtnOn : ''}`} onClick={() => setCham((x) => !x)}>{tx.chamRua}</button>
          {(['khong', 'vi', 'en'] as const).map((k) => (
            <button key={k} type="button" className={`${s.modeBtn} ${che === k ? s.modeBtnOn : ''}`} onClick={() => setChe(k)}>
              {k === 'khong' ? tx.hienHet : k === 'vi' ? tx.cheViet : tx.cheAnh}
            </button>
          ))}
        </div>
        <div ref={ref}>
          {ngay.cau.map((c, i) => (
            <div key={c.id} data-i={i} style={dang === i ? { outline: '2px solid var(--c1)', borderRadius: 14 } : undefined}>
              <CauNghe en={c.en} vi={che === 'vi' ? undefined : c.vi} an={che === 'en'} phu={<span className={s.qKhung}>{c.khung}</span>} />
            </div>
          ))}
        </div>
      </div>
      <NutTiep nhan={tx.sangViAnh} onClick={() => { stopAudio(); onTiep(); }} />
    </>
  );
}

/* ── 💬 Hội thoại & ⚡ trò chơi ghép câu ── */
const KEY_KY_LUC = 'en-cau-nen:ky-luc-ghep';
function GameGhep({ ngay, onTraLoi }: { ngay: NgayCauNen; onTraLoi: (id: string, d: boolean) => void }) {
  const tx = CHU[useTranslation().locale];
  const [lan, setLan] = useState(0);
  const ds = useMemo(() => xao(ngay.cau, hatTu(`${ngay.n}-game-${lan}`)).slice(0, 8).map((cau) => ({ cau, kieu: 've' as const })), [ngay, lan]);
  const bd = useRef(Date.now());
  const [giay, setGiay] = useState(0);
  const [kq, setKq] = useState<{ t: number; d: number; kyLuc: boolean } | null>(null);
  const [kyLuc, setKyLuc] = useState<number | null>(null);
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem(KEY_KY_LUC) || '{}')[ngay.n]; if (v) setKyLuc(v); } catch { /* bỏ qua */ } }, [ngay.n]);
  useEffect(() => { bd.current = Date.now(); setKq(null); const t = setInterval(() => setGiay(Math.round((Date.now() - bd.current) / 1000)), 500); return () => clearInterval(t); }, [lan]);
  if (kq) return (
    <div className={s.done}>
      <div className={s.doneBig}>{kq.t}s</div>
      <div style={{ fontWeight: 700 }}>{tx.dung8(kq.d)}{' '}{kq.kyLuc ? tx.kyLucMoi : kyLuc ? tx.kyLuc(kyLuc) : ''}</div>
      <button type="button" className={s.btn} style={{ marginTop: 12 }} onClick={() => setLan((x) => x + 1)}><Timer size={15} />{' '}{tx.choiMoi}</button>
    </div>
  );
  return (
    <>
      <div className={s.combo} style={{ marginBottom: 8 }}>⏱ {giay}s {kyLuc ? <span className={s.muted}>{tx.kyLuc(kyLuc)}</span> : null}</div>
      <PhienLuyen key={lan} ds={ds} kho={ngay.cau} tieuDe={tx.ghepNhanh} epCheDo="ghep" onTraLoi={onTraLoi}
        onXong={(d) => {
          const t = Math.round((Date.now() - bd.current) / 1000);
          const moi = d === 8 && (!kyLuc || t < kyLuc);
          if (moi) { setKyLuc(t); try { const o = JSON.parse(localStorage.getItem(KEY_KY_LUC) || '{}'); o[ngay.n] = t; localStorage.setItem(KEY_KY_LUC, JSON.stringify(o)); } catch { /* bỏ qua */ } }
          setKq({ t, d, kyLuc: moi });
        }} nhan={tx.xemThoiGian} />
    </>
  );
}

export function PhanHoiThoai({ ngay, onTraLoi, onTiep }: { ngay: NgayCauNen; onTraLoi: (id: string, d: boolean) => void; onTiep: () => void }) {
  const tx = CHU[useTranslation().locale];
  const [che, setChe] = useState(false);
  const [game, setGame] = useState(false);
  const ht = ngay.hoiThoai;
  const phat = () => ht && play(ht.luot.map((l) => ({ text: l.en, voice: l.vai === 'A' ? 'us-nu' : 'us-nam', congKhai: true })), undefined, { gapMs: 500 });
  return (
    <>
      {ht && (
        <div className={s.card}>
          <div className={s.cardTitle}>💬 {ht.tieuDe}</div>
          <div className={s.cardSub}>{tx.hoi1}{' '}<b>{tx.tuNoi}</b>{' '}{tx.hoi2}</div>
          <div className={s.modeRow}>
            <button type="button" className={s.modeBtn} onClick={phat}><Play size={14} />{' '}{tx.ngheDoan}</button>
            <button type="button" className={`${s.modeBtn} ${che ? s.modeBtnOn : ''}`} onClick={() => setChe((x) => !x)}>{che ? <EyeOff size={14} /> : <Eye size={14} />}{' '}{tx.cheAnh}</button>
          </div>
          <div className={s.chat}>
            {ht.luot.map((l, i) => (
              <div key={i} className={`${s.bub} ${l.vai === 'A' ? s.bubA : s.bubB}`}>
                <div className={s.bubWho}>{l.ten}</div>
                <CauNghe en={l.en} vi={l.vi} an={che} voice={l.vai === 'A' ? 'us-nu' : 'us-nam'} />
              </div>
            ))}
          </div>
        </div>
      )}
      <div className={s.card}>
        <div className={s.cardTitle}>{tx.ghepNhanhIcon}</div>
        <div className={s.cardSub}>{tx.ghepMo}</div>
        {game ? <GameGhep ngay={ngay} onTraLoi={onTraLoi} /> : <button type="button" className={s.btn} onClick={() => setGame(true)}><Timer size={16} />{' '}{tx.batDau}</button>}
      </div>
      <NutTiep nhan={tx.sangViet} onClick={onTiep} />
    </>
  );
}

/* ── ✍️ Viết tay ── */
function ChepCau({ cau, cheDo, onTraLoi }: { cau: Cau[]; cheDo: 'chep' | 'viet'; onTraLoi: (id: string, d: boolean) => void }) {
  const tx = CHU[useTranslation().locale];
  const [mo, setMo] = useState<Record<string, boolean>>({});
  const [cham, setCham] = useState<Record<string, boolean>>({});
  return (
    <div>
      {cau.map((c, i) => (
        <div key={c.id} className={s.copyItem}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <span className={s.copyNum}>{i + 1}</span>
            <div style={{ flex: 1 }}>
              {cheDo === 'chep' ? (
                <><CauNghe en={c.en} vi={c.vi} /></>
              ) : (
                <>
                  <div style={{ fontSize: 17, fontWeight: 600 }}>{c.vi}</div>
                  <div className={s.muted}>{c.khung}</div>
                  {!mo[c.id] ? (
                    <button type="button" className={s.chipBtn} style={{ marginTop: 6 }} onClick={() => setMo({ ...mo, [c.id]: true })}><Eye size={14} />{' '}{tx.vietXong}</button>
                  ) : (
                    <>
                      <CauNghe en={c.en} phu={c.alt?.length ? tx.cungDung(c.alt.join(' · ')) : undefined} />
                      {c.loi && <div className={s.loi}>⚠️ <Chu text={c.loi} /></div>}
                      {cham[c.id] === undefined ? (
                        <div className={s.cauTools}>
                          <span className={s.muted}>{tx.hoiDung}</span>
                          <button type="button" className={s.chipBtn} onClick={() => { setCham({ ...cham, [c.id]: true }); onTraLoi(c.id, true); }}><Check size={14} />{' '}{tx.dungNut}</button>
                          <button type="button" className={s.chipBtn} onClick={() => { setCham({ ...cham, [c.id]: false }); onTraLoi(c.id, false); }}><X size={14} />{' '}{tx.saiNut}</button>
                        </div>
                      ) : <div className={s.muted}>{cham[c.id] ? tx.daGhiDung : tx.daGhiSai}</div>}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PhanVietTay({ ngay, onTraLoi, onIn, onTiep }: { ngay: NgayCauNen; onTraLoi: (id: string, d: boolean) => void; onIn: () => void; onTiep: () => void }) {
  const tx = CHU[useTranslation().locale];
  const [cheDo, setCheDo] = useState<'chep' | 'viet'>('viet');
  const [moMau, setMoMau] = useState(false);
  const v = ngay.viet;
  return (
    <>
      <div className={s.card}>
        <div className={s.cardTitle}>{tx.vietTayTd}</div>
        <div className={s.cardSub}>{tx.vietTayMo}</div>
        <button type="button" className={s.btnGhost} onClick={onIn}><Printer size={16} />{' '}{tx.banIn(ngay.n)}</button>
        {v && (
          <>
            <div style={{ fontWeight: 800, margin: '16px 0 6px' }}>{tx.datCau}</div>
            <ul className={s.list}>{v.y.map((x, i) => <li key={i}><Chu text={x} /></li>)}</ul>
            <div style={{ fontWeight: 800, margin: '14px 0 6px' }}>{tx.chinhTa}</div>
            <ul className={s.list}>{v.chinhTa.map((x, i) => <li key={i}><Chu text={x} /></li>)}</ul>
          </>
        )}
      </div>
      <div className={s.card}>
        <div className={s.cardTitle}>{tx.chepCau}</div>
        <div className={s.modeRow}>
          <button type="button" className={`${s.modeBtn} ${cheDo === 'viet' ? s.modeBtnOn : ''}`} onClick={() => setCheDo('viet')}>{tx.vietLaiVi}</button>
          <button type="button" className={`${s.modeBtn} ${cheDo === 'chep' ? s.modeBtnOn : ''}`} onClick={() => setCheDo('chep')}>{tx.chepAnh}</button>
        </div>
        <div className={s.cardSub}>{cheDo === 'viet' ? tx.vietLaiMo : tx.chepMo}</div>
        <ChepCau cau={ngay.cau} cheDo={cheDo} onTraLoi={onTraLoi} />
      </div>
      {v && (
        <div className={s.card}>
          <div className={s.cardTitle}>{tx.vietDoan}</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}><Chu text={v.de} /></div>
          <div className={s.lines}>{[0, 1, 2, 3, 4].map((k) => <div key={k} className={s.line} />)}</div>
          {!moMau ? (
            <button type="button" className={s.chipBtn} style={{ marginTop: 10 }} onClick={() => setMoMau(true)}><Eye size={14} />{' '}{tx.xemDoan}</button>
          ) : (
            <div style={{ marginTop: 10 }}>
              <div className={s.qLabel}>{tx.doanMau}</div>
              {v.mau.map((x, i) => <CauNghe key={i} en={x.en} vi={x.vi} />)}
            </div>
          )}
        </div>
      )}
      <NutTiep nhan={tx.sangOn} onClick={onTiep} />
    </>
  );
}

/* ── 📄 Bản in / xem gọn ── */
export function BanIn({ ngay, onVe }: { ngay: NgayCauNen; onVe: () => void }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const b = ngay.bai;
  return (
    <div className={s.printPage}>
      <div className={`${s.noPrint} ${s.qActions}`} style={{ marginTop: 0, marginBottom: 12 }}>
        <button type="button" className={s.btnGhost} onClick={onVe}>{tx.quayLai(ngay.n)}</button>
        <button type="button" className={s.btn} onClick={() => window.print()}><Printer size={16} />{' '}{tx.inPdf}</button>
      </div>
      <h1>{tx.ngayTen(ngay.n, tenNgay(lg, ngay))}</h1>
      <div>{ngay.mucTieu}</div>
      <h2>{tx.in1}</h2>
      <ul>{b.y.map((x, i) => <li key={i}><Chu text={x} /></li>)}</ul>
      {b.khung.map((k, i) => <div key={i}><b>{k.mau}</b> — {k.vi}</div>)}
      <h2>{tx.in2}</h2>
      {b.soSanh.map((x, i) => <div key={i} className={s.printRow}><span>{i + 1}.</span><span>{x.vi} → <s>{x.tungChu}</s> → <b>{x.en}</b> · <Chu text={x.viSao} /></span></div>)}
      {ngay.nguPhap?.length ? <><h2>{tx.in3}</h2><Blocks blocks={ngay.nguPhap} /></> : null}
      {ngay.tuVung?.length ? (
        <>
          <h2>{tx.in4}</h2>
          <div className={s.printVocab}>
            {ngay.tuVung.map((t) => (
              <div key={t.w} className={s.printV}>
                <Anh anh={t.anh} alt={t.w} />
                <div><b>{t.w}</b> ({t.loai}) — {t.vi}<br /><i>{t.ex}</i></div>
              </div>
            ))}
          </div>
        </>
      ) : null}
      <h2>{tx.in5(ngay.cau.length)}</h2>
      {ngay.cau.map((c, i) => (
        <div key={c.id} className={s.printRow}>
          <span>{i + 1}.</span>
          <div>{c.vi} <span style={{ color: '#777', fontSize: 12 }}>[{c.khung}]</span><div className={s.printLine} /></div>
        </div>
      ))}
      {ngay.viet && (
        <>
          <h2>{tx.in6}</h2>
          <div><Chu text={ngay.viet.de} /></div>
          {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} className={s.printLine} />)}
        </>
      )}
      <h2>{tx.dapAn}</h2>
      <ol style={{ columns: 2, fontSize: 13 }}>{ngay.cau.map((c) => <li key={c.id}>{c.en}</li>)}</ol>
      {ngay.viet && <><b>{tx.doanMauHai}</b> {ngay.viet.mau.map((x) => x.en).join(' ')}</>}
    </div>
  );
}
