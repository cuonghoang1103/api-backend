'use client';
/**
 * Màn đọc một bài (DOCNGHE2912): xem liền đoạn hay từng câu, dịch ngay cạnh, furigana / pinyin bật tắt, nghe từng câu hoặc cả bài,
 * chạm từ để tra. Tiếng đi qua bộ phát chung `components/sach-hoc/audio.ts`. Mở bài, nghe, tra từ đều KHÔNG ghi tiến độ; chỉ nút Nộp bài
 * (CauHoi.tsx) mới ghi. Phần tách câu và cách đọc: `lib/baiDoc.ts`.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AArrowDown, AArrowUp, Eye, EyeOff, Languages, Pause, Play, SkipBack, SkipForward, Square, Volume2 } from 'lucide-react';
import { BaoThanhNghe } from '@/components/language/ctl/BaoThanhNghe';
import { getRate, onRate, setRate, stopAudio, type Clip } from '@/components/sach-hoc/audio';
import { GIONG_MAC_DINH, NutLuu, NutNghe, TraNhanh, css as c, idMucSan, phat } from '@/components/language/ctl/chung';
import { ChuDoc } from '@/components/language/ctl/ChuDoc';
import { capNhapMon, type BaiMo, type NnDoc } from '@/lib/baiDoc';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { CHU_NGHE_DOC } from '@/app/language/chu/ngheDoc';
import s from './doc.module.css';

const TOC = [0.6, 0.75, 0.9, 1, 1.15, 1.3];
const KHOA = { co: 'ctl:bai-doc:co', cachXem: 'ctl:bai-doc:cach-xem', dich: 'ctl:bai-doc:dich', cachDoc: 'ctl:bai-doc:cach-doc' };
const doc = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const ghi = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* chế độ riêng tư */ } };

type Phat = { ca: boolean; cau: number } | null;

export function BaiDoc({ bai, nn, cap }: { bai: BaiMo; nn: NnDoc; cap?: string | null }) {
  const tx = useChu(CHU_NGHE_DOC);
  const nt = useTieng();
  const [co, setCo] = useState(1);
  const [tungCau, setTungCau] = useState(() => capNhapMon(cap));
  const [dich, setDich] = useState(false);
  const [cachDoc, setCachDoc] = useState(true);
  const [mo, setMo] = useState<ReadonlySet<string>>(new Set());
  const [tra, setTra] = useState<string | null>(null);
  const [toc, setToc] = useState(1);
  const [dang, setDang] = useState<Phat>(null);
  const [cho, setCho] = useState(0);
  const luot = useRef(0);

  // Lựa chọn của người học nhớ trên máy (cỡ chữ, cách xem…), không phải tiến độ.
  useEffect(() => {
    const v = Number(doc(KHOA.co));
    if (v >= 0.8 && v <= 1.8) setCo(v);
    const x = doc(KHOA.cachXem);
    if (x) setTungCau(x === 'cau');
    setDich(doc(KHOA.dich) === '1');
    setCachDoc(doc(KHOA.cachDoc) !== '0');
    setToc(getRate());
    return onRate(setToc);
  }, []);
  useEffect(() => () => stopAudio(), [bai]);

  const ds = useMemo(() => bai.doan.flatMap((d) => d.cau), [bai]);
  const dau = useMemo(() => { let n = 0; return bai.doan.map((d) => { const t = n; n += d.cau.length; return t; }); }, [bai]);
  const nhan = useMemo(() => new Set(bai.tuVung.map((t) => t.chu.toLowerCase())), [bai]);
  const coDichCau = ds.some((x) => x.viet);
  const coDich = coDichCau || bai.doan.some((d) => d.viet) || !!bai.dichRoi;

  // Giữ ngoặc furigana: bộ phát tự bỏ, riêng cụm có số ({6時|ろくじ}) thì đọc theo kana cho đúng.
  const clip = useCallback((i: number): Clip => ({ text: (nn === 'ja' ? ds[i]!.goc : ds[i]!.chu).trim(), voice: GIONG_MAC_DINH[nn] }), [ds, nn]);
  const phatDay = useCallback((tu: number, den: number, ca: boolean) => {
    const my = ++luot.current;
    void phat(ds.slice(tu, den).map((_, j) => clip(tu + j)), () => { if (luot.current === my) setDang(null); },
      { gapMs: 350, onClip: (j) => { if (luot.current === my) { setDang({ ca, cau: tu + j }); if (ca) setCho(tu + j); } } });
    setDang({ ca, cau: tu });
  }, [ds, clip]);
  const ngheCa = (tu: number) => { const i = Math.max(0, Math.min(tu, ds.length - 1)); setCho(i); phatDay(i, ds.length, true); };
  const ngheCau = (i: number) => (dang && !dang.ca && dang.cau === i ? stopAudio() : phatDay(i, i + 1, false));

  useEffect(() => { if (dang?.ca) document.getElementById(`cau-${dang.cau}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [dang]);

  const doiCo = (v: number) => { const m = Math.min(1.8, Math.max(0.8, Math.round(v * 10) / 10)); setCo(m); ghi(KHOA.co, String(m)); };
  const moRieng = (k: string) => setMo((cu) => { const m = new Set(cu); if (m.has(k)) m.delete(k); else m.add(k); return m; });
  const chuGoc = nn === 'en' ? 19 : 22;
  const nutDich = (k: string) => (dich ? null : (
    <button type="button" className={`${c.chip} ${c.chipNho}`} aria-expanded={mo.has(k)} data-on={mo.has(k) || undefined} onClick={() => moRieng(k)}>
      <Languages size={14} /> {mo.has(k) ? tx.anDich : tx.dichNut}</button>
  ));

  return (
    <div style={{ '--co': `${Math.round(chuGoc * co)}px` } as CSSProperties}>
      <div className={s.thanh}>
        <div className={c.seg} role="group" aria-label={tx.cachXem}>
          {([[false, tx.lienDoan], [true, tx.tungCau]] as const).map(([v, ten]) => (
            <button key={ten} type="button" aria-pressed={tungCau === v} className={c.segBtn} data-on={tungCau === v || undefined}
              onClick={() => { setTungCau(v); ghi(KHOA.cachXem, v ? 'cau' : 'doan'); }}>{ten}</button>
          ))}
        </div>
        {coDich && (
          <button type="button" className={c.chip} aria-pressed={dich} data-on={dich || undefined} onClick={() => { setDich(!dich); setMo(new Set()); ghi(KHOA.dich, dich ? '0' : '1'); }}>
            <Languages size={16} /> {dich ? tx.anDich : tx.hienBanDich}</button>
        )}
        {bai.coCachDoc && (
          <button type="button" className={c.chip} aria-pressed={cachDoc} data-on={cachDoc || undefined} onClick={() => { setCachDoc(!cachDoc); ghi(KHOA.cachDoc, cachDoc ? '0' : '1'); }}>
            {cachDoc ? <Eye size={16} /> : <EyeOff size={16} />} {nn === 'ja' ? 'Furigana' : 'Pinyin'}</button>
        )}
        <div className={s.co}>
          <button type="button" onClick={() => doiCo(co - 0.1)} disabled={co <= 0.8} aria-label={tx.giamCo}><AArrowDown size={20} /></button>
          <span aria-live="polite">{Math.round(co * 100)}%</span>
          <button type="button" onClick={() => doiCo(co + 0.1)} disabled={co >= 1.8} aria-label={tx.tangCo}><AArrowUp size={20} /></button>
        </div>
      </div>
      <p className={c.note} style={{ marginBottom: 10 }}>{tx.huongDanDoc}</p>

      <article className={s.bai}>
        {ds.length === 0 ? <p>{tx.chuaCoNoiDung}</p> : bai.doan.map((d, i) => (tungCau ? (
          <div key={i} className={s.doan}>
            {d.cau.map((x, j) => {
              const k = dau[i]! + j;
              return (
                <div key={k} id={`cau-${k}`} className={s.dong} data-dang={dang?.cau === k || undefined}>
                  <button type="button" className={c.icoBtn} data-on={(dang && !dang.ca && dang.cau === k) || undefined} aria-label={tx.ngheCau} title={tx.ngheCau} onClick={() => ngheCau(k)}>
                    {dang && !dang.ca && dang.cau === k ? <Square size={13} fill="currentColor" /> : <Volume2 size={18} />}</button>
                  <div className={c.minh}>
                    <ChuDoc goc={x.goc} nn={nn} hienDoc={cachDoc} onTu={setTra} nhan={nhan} />
                    {x.viet && (dich || mo.has(`c${k}`)) ? <div className={s.viet}>{x.viet}</div> : null}
                    {x.viet ? <div>{nutDich(`c${k}`)}</div> : null}
                  </div>
                </div>
              );
            })}
            {!coDichCau && d.viet ? <div className={s.nutDoan}>{nutDich(`d${i}`)}</div> : null}
            {!coDichCau && d.viet && (dich || mo.has(`d${i}`)) ? <div className={s.viet}>{d.viet}</div> : null}
          </div>
        ) : (
          <div key={i} className={s.doan}>
            <p>{d.cau.map((x, j) => (
              <span key={j} id={`cau-${dau[i]! + j}`} className={s.cau} data-dang={dang?.cau === dau[i]! + j || undefined}>
                <ChuDoc goc={x.goc} nn={nn} hienDoc={cachDoc} onTu={setTra} nhan={nhan} />
              </span>
            ))}</p>
            <div className={s.nutDoan}>
              <button type="button" className={`${c.chip} ${c.chipNho}`} onClick={() => phatDay(dau[i]!, dau[i]! + d.cau.length, false)}><Volume2 size={14} /> {tx.ngheDoan}</button>
              {d.viet ? nutDich(`d${i}`) : null}
            </div>
            {d.viet && (dich || mo.has(`d${i}`)) ? <div className={s.viet}>{d.viet}</div> : null}
          </div>
        )))}
      </article>
      {dich && bai.dichRoi ? <section className={s.roi}><h2 className={c.h3} style={{ marginBottom: 8 }}>{tx.banDich}</h2>{bai.dichRoi.map((d, i) => <p key={i}>{d}</p>)}</section> : null}

      {ds.length > 0 && (
        <div className={c.playBar}><BaoThanhNghe />
          <button type="button" className={c.playSide} onClick={() => ngheCa(cho - 1)} disabled={cho <= 0} aria-label={tx.cauTruoc}><SkipBack size={20} /></button>
          <button type="button" className={c.playMain} onClick={() => (dang ? stopAudio() : ngheCa(cho))} aria-label={dang ? tx.dung : tx.ngheCaBai}>
            {dang ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}</button>
          <button type="button" className={c.playSide} onClick={() => ngheCa(cho + 1)} disabled={cho >= ds.length - 1} aria-label={tx.cauSau}><SkipForward size={20} /></button>
          <div className={c.playInfo}>
            <div className={c.playTitle}>{dang ? tx.dangNgheCau(dang.cau + 1, ds.length) : tx.ngheCaBai}</div>
            <div className={c.thanh}><i style={{ width: `${((cho + (dang?.ca ? 1 : 0)) / ds.length) * 100}%` }} /></div>
          </div>
          <select className={`${c.select} ${s.chonToc}`} value={toc} aria-label={tx.tocDo} onChange={(e) => setRate(Number(e.target.value))}>
            {[...new Set([...TOC, toc])].sort((a, b) => a - b).map((v) => <option key={v} value={v}>{nt === 'vi' ? String(v).replace('.', ',') : v}×</option>)}
          </select>
        </div>
      )}

      {bai.tuVung.length > 0 && (
        <section className={s.phu}>
          <h2 className={c.h2}>{tx.tuTrongBai(bai.tuVung.length)}</h2>
          <div className={s.tuLuoi}>
            {bai.tuVung.map((w) => (
              <div key={w.chu} className={c.vocabRow}>
                <div className={c.minh}>
                  <div><span className={c.vocabChu} lang={nn === 'zh' ? 'zh-CN' : nn}>{w.chu}</span>{w.doc ? <span className={c.vocabDoc} style={{ fontSize: 15 }}>{w.doc}</span> : null}</div>
                  <div className={c.vocabNghia}>{w.nghia}</div>
                </div>
                <NutNghe chu={w.chu} nn={nn} />
                <NutLuu nho nn={nn} muc={{ id: idMucSan(nn, w.chu), chu: w.chu, doc: w.doc ?? null, nghiaVi: w.nghia }} />
              </div>
            ))}
          </div>
        </section>
      )}
      {tra ? <TraNhanh chu={tra} nn={nn} san={bai.tuVung} dong={() => setTra(null)} /> : null}
    </div>
  );
}
