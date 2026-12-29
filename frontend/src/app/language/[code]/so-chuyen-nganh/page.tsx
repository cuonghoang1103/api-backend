'use client';

/**
 * Sổ tay chuyên ngành — bản web của `SoChuyenNganhCTL` (app CT Language), 24/11/2026.
 * Hai phần: TỪ THEO ĐỀ THI (bộ theo môn FPT, chia phần — cũng là các nhóm "Chuyên ngành · môn" trong Học từ vựng › Theo chủ
 * đề) và THEO NGHỀ (đi làm, thực tập, du học). Bấm một bộ ⇒ xem từ, nghe, lưu vào sổ (đồng bộ với app), học / ôn.
 */
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Briefcase, Check, ChevronRight, GraduationCap, Search } from 'lucide-react';
import { HanViet, KhungCTL, css as s } from '@/components/language/ctl/chung';
import { apiSoChuyenNganh, laBoDeThi, loiMang, nnTuCode, type BoChuyenNganh, type KetQuaTimScn } from '@/lib/ctlanguage/api';
import { useSoTu } from '@/lib/ctlanguage/dongBo';
import { nguonSoCn, soTheoNguon, theTrongSo } from '@/lib/ctlanguage/soTu';
import { tenTieng, useChu, useTieng } from '@/app/language/chu/chung';
import { useNoiDung } from '@/app/language/chu/noiDung';
import { CHU_CHU_CAI } from '@/app/language/chu/chuCai';

const monCua = (b: BoChuyenNganh, docDeThi: string) => (b.ma.startsWith('doc-de-thi') ? docDeThi : b.ten.split(' · ')[0] ?? b.ten);

export default function SoChuyenNganhPage() {
  const tx = useChu(CHU_CHU_CAI);
  const nt = useTieng();
  const nd = useNoiDung('chuyenNganh');
  const code = String(useParams().code);
  const nn = nnTuCode(code);
  const so = useSoTu();
  const [bo, setBo] = useState<BoChuyenNganh[] | null>(null);
  const [loiGoc, setLoi] = useState<unknown>(null);
  const loi = loiGoc ? loiMang(loiGoc, nt) : null;
  const [tim, setTim] = useState('');

  useEffect(() => {
    if (!nn) return;
    let song = true;
    apiSoChuyenNganh.danhSach(nn).then((d) => song && setBo(d.bo)).catch((e) => song && setLoi(e));
    return () => { song = false; };
  }, [nn]);

  const q = tim.trim().toLowerCase();
  /** Từ khớp, máy chủ tìm trên toàn bộ từ (TIMSCN2912). `q` đi kèm để không hiện kết quả của lần gõ trước. */
  const [khop, setKhop] = useState<{ q: string; bo: KetQuaTimScn[] } | null>(null);
  useEffect(() => {
    if (!nn || !q) { setKhop(null); return; }
    let song = true;
    const h = setTimeout(() => apiSoChuyenNganh.tim(nn, q).then((d) => song && setKhop({ q, bo: d.bo })).catch(() => song && setKhop({ q, bo: [] })), 250);
    return () => { song = false; clearTimeout(h); };
  }, [nn, q]);
  const tuKhop = khop?.q === q ? khop.bo : [];
  const dangTim = !!q && khop?.q !== q;
  const loc = useMemo(() => (bo ?? []).filter((b) => !q || b.ten.toLowerCase().includes(q) || (b.moTa ?? '').toLowerCase().includes(q) || nd(b.ten).toLowerCase().includes(q) || (b.mau ?? []).some((m) => m.toLowerCase().includes(q))), [bo, q, nd]);
  const deThi = loc.filter((b) => laBoDeThi(b.ma));
  const nghe = loc.filter((b) => !laBoDeThi(b.ma));
  const theoMon = useMemo(() => {
    const m = new Map<string, BoChuyenNganh[]>();
    for (const b of deThi) m.set(monCua(b, tx.docDeThi), [...(m.get(monCua(b, tx.docDeThi)) ?? []), b]);
    return [...m.entries()];
  }, [deThi, tx]);
  const soMon = new Set((bo ?? []).filter((b) => laBoDeThi(b.ma) && !b.ma.startsWith('doc-de-thi')).map((b) => monCua(b, tx.docDeThi))).size;

  const daLuu = (b: BoChuyenNganh) => {
    if (!nn || !so.dangNhap) return null;
    const ids = soTheoNguon(so.guong, nn, nguonSoCn(b.ma)).map((x) => x.id);
    return ids.length ? theTrongSo(so.guong, nn, ids).length : null;
  };

  if (!nn) return <KhungCTL code={code} dangO="so-chuyen-nganh" tieuDe={tx.soChuyenNganh}><div className={s.trong}>{tx.scnCo}</div></KhungCTL>;

  const the = (b: BoChuyenNganh) => {
    const n = daLuu(b);
    return (
      <Link key={b.ma} href={`/language/${code}/so-chuyen-nganh/${b.ma}`} className={s.epCard} style={{ '--c1': 'var(--lh-accent)' } as CSSProperties}>
        <span className={s.loIco}>{laBoDeThi(b.ma) ? <GraduationCap size={20} /> : <Briefcase size={20} />}</span>
        <span className={s.minh}>
          <span className={s.epTitle} style={{ display: 'block' }}>{nd(b.ten)}</span>
          <span className={s.baiMau} style={{ display: 'block' }}>{tx.scnTu(b.soTu ?? 0, (b.mau ?? []).slice(0, 3).join(' · '))}</span>
          {b.moTa ? <span className={`${s.note} ${s.ten2}`}>{nd(b.moTa)}</span> : null}
          {n != null ? <span className={s.xong} style={{ fontSize: 12.5 }}><Check size={12} style={{ display: 'inline' }} /> {tx.daLuuVaoSo(n, b.soTu ?? 0)}</span> : null}
        </span>
        <ChevronRight size={16} style={{ color: 'var(--lh-ink-3)', flex: 'none', alignSelf: 'center' }} />
      </Link>
    );
  };

  return (
    <KhungCTL code={code} dangO="so-chuyen-nganh" tieuDe={tx.scnTieuDe(tenTieng(nn, nt))}>
      <p className={s.eyebrow}>{tx.soTayNn(tenTieng(nn, nt))}</p>
      <h1 className={s.h1}>{tx.soChuyenNganh}</h1>
      <p className={s.lede}>{tx.scnMo(nn === 'en' && soMon ? tx.scnMoDe : '')}</p>
      <label className={s.chip} style={{ marginTop: 18, width: '100%', maxWidth: 420 }}>
        <Search size={14} />
        <input value={tim} onChange={(e) => setTim(e.target.value)} placeholder={tx.timScn}
          style={{ background: 'transparent', outline: 'none', border: 0, flex: 1, minWidth: 0, color: 'var(--lh-ink)' }} aria-label={tx.timBo} />
      </label>
      {loi ? <div className={s.loi} style={{ marginTop: 20 }}>{loi}</div> : null}
      {!bo && !loi ? <div className={s.trong}>{tx.dangTaiBo}</div> : null}

      {tuKhop.length ? (
        <section className={s.section}>
          <div className={s.sectionHead}><h2 className={s.h2}>{tx.tuKhop}</h2><span className={s.note}>{tx.soTuKhop(tuKhop.reduce((a, b) => a + b.soKhop, 0))}</span></div>
          {tuKhop.map((b) => (
            <div key={b.ma} style={{ marginTop: 14 }}>
              <div className={s.h3} style={{ marginBottom: 8 }}>{nd(b.ten)}</div>
              <div className={s.card} style={{ padding: '4px 16px' }}>
                {b.tu.map((t) => (
                  <Link key={t.chu} href={`/language/${code}/so-chuyen-nganh/${b.ma}?tu=${encodeURIComponent(t.chu)}`} className={s.vocabRow}>
                    <span className={s.minh}>
                      <span style={{ display: 'block' }}><span className={s.vocabChu}>{t.chu}</span>{t.doc ? <span className={s.vocabDoc}>{t.doc}</span> : null}<HanViet am={t.hanViet} /></span>
                      <span className={s.vocabNghia} style={{ display: 'block' }}>{t.nghiaVi}</span>
                    </span>
                    <ChevronRight size={16} style={{ color: 'var(--lh-ink-3)', flex: 'none', alignSelf: 'center' }} />
                  </Link>
                ))}
                {b.soKhop > b.tu.length ? <div className={s.note} style={{ padding: '8px 0' }}>{tx.conTuKhop(b.soKhop - b.tu.length)}</div> : null}
              </div>
            </div>
          ))}
        </section>
      ) : null}

      {theoMon.length ? (
        <section className={s.section}>
          <div className={s.sectionHead}>
            <h2 className={s.h2}>{tx.tuTheoDe}</h2>
            <span className={s.note}>{tx.boNhom(deThi.length, theoMon.length, nn === 'en' ? tx.hocTheoBaiO : '')}</span>
          </div>
          {theoMon.map(([mon, ds]) => (
            <div key={mon} style={{ marginTop: 14 }}>
              <div className={s.h3} style={{ marginBottom: 8 }}>{mon}</div>
              <div className={s.grid}>{ds.map(the)}</div>
            </div>
          ))}
        </section>
      ) : null}

      {nghe.length ? (
        <section className={s.section}>
          <div className={s.sectionHead}><h2 className={s.h2}>{tx.theoNghe}</h2><span className={s.note}>{tx.soBo(nghe.length)}</span></div>
          <div className={s.grid}>{nghe.map(the)}</div>
        </section>
      ) : null}
      {bo && !loc.length && !tuKhop.length && !dangTim ? <div className={s.trong}>{tx.khongBoKhop(tim)}</div> : null}
    </KhungCTL>
  );
}
