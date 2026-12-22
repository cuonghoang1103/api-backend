'use client';
/** Podcast: nghe tập của mình và kênh RSS (lời chạy theo), viết tập, tự thu ngay trong trình duyệt. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Mic, Pause, Play, Square } from 'lucide-react';
import { cauLoi, khongGianApi, type KenhPodcast, type TapGon, type TapPodcast, type TapRss } from '@/lib/khongGian/api';
import type { BoChu } from '@/lib/khongGian/chu';
import { chuGio } from '@/lib/khongGian/dongHo';
import { cauDangDoc, demChu, mocCau, tachCau, uocGiay } from '@/lib/khongGian/loiTap';
import { phanTram } from '@/components/tieng-nen/BangTiengNen';
import { chuanBiPodcast, useMayPodcast, type TapPhat } from './mayPodcast';
import s from './kg.module.css';

const cua = (t: TapGon & Partial<TapPodcast>, chu: BoChu): TapPhat => ({ khoa: `t${t.id}`, ten: t.ten, nguon: chu.tapMinh, url: t.tieng, giay: t.tieng ? t.giay : uocGiay(tachCau(t.loi ?? '')), loi: t.loi ?? null, moc: t.moc ?? null });

function DangNghe({ t }: { t: BoChu }) {
  const m = useMayPodcast(), dong = useRef<HTMLDivElement>(null), tap = m.tap;
  const cau = useMemo(() => (tap?.loi ? tachCau(tap.loi) : []), [tap?.loi]);
  const moc = useMemo(() => mocCau(cau, m.dai, tap?.moc ?? null), [cau, m.dai, tap?.moc]);
  const dang = cau.length ? cauDangDoc(moc, m.vt) : -1;
  useEffect(() => {
    const e = dong.current?.children[dang] as HTMLElement | undefined;
    if (e && dong.current) dong.current.scrollTo({ top: e.offsetTop - dong.current.clientHeight / 3, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [dang]);
  if (!tap) return null;
  return (
    <section className={s.dangNghe} aria-label={tap.ten}>
      <div className={s.podDau}><button type="button" className={`${s.tron} ${s.to}`} aria-label={m.phat ? t.tamDung : t.phat} onClick={m.bam}>{m.phat ? <Pause size={22} fill="currentColor" aria-hidden /> : <Play size={22} fill="currentColor" aria-hidden />}</button><div><b>{tap.ten}</b><small>{chuGio(m.vt * 1000, false)} / {m.dai ? chuGio(m.dai * 1000, false) : '–:–'}</small></div>
        <select aria-label={t.podTocDo} value={m.toc} onChange={(e) => m.datToc(Number(e.target.value))}>{[0.75, 1, 1.25, 1.5, 2].map((v) => <option key={v} value={v}>{v}×</option>)}</select></div>
      <input className={s.tua} type="range" min={0} max={Math.max(1, Math.round(m.dai))} value={Math.round(m.vt)} style={phanTram(m.dai ? m.vt / m.dai : 0)} aria-label={t.viTri} onChange={(e) => m.tua(Number(e.target.value))} />
      {m.hong && <p role="alert" className={s.loiBao}>{t.podHong}</p>}
      {cau.length > 0 && <div ref={dong} className={s.loiChay}>{cau.map((c, i) => <button key={i} type="button" data-bat={i === dang || undefined} aria-current={i === dang || undefined} onClick={() => m.tua(moc[i]!)}>{c}</button>)}</div>}
    </section>
  );
}

const KIEU_THU = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'];
/** Thu theo từng câu: câu đang đọc sáng lên, bấm "Câu tiếp" là ghi mốc. */
function MayThu({ t, loi, xong, huy, bao }: { t: BoChu; loi: string; xong: (b: Blob, giay: number, moc: number[]) => Promise<void>; huy: () => void; bao: (s: string) => void }) {
  const cau = useMemo(() => tachCau(loi), [loi]), [dang, setDang] = useState(false), [gui, setGui] = useState(false), [i, setI] = useState(0), [giay, setGiay] = useState(0);
  const r = useRef<{ mr?: MediaRecorder; dong?: MediaStream; phan: Blob[]; bd: number; moc: number[]; bo: boolean }>({ phan: [], bd: 0, moc: [], bo: false });
  const dongMic = useCallback(() => { r.current.dong?.getTracks().forEach((x) => x.stop()); r.current.dong = undefined; }, []);
  useEffect(() => { const x = r.current; return () => { x.bo = true; if (x.mr?.state === 'recording') x.mr.stop(); dongMic(); }; }, [dongMic]);
  useEffect(() => { if (!dang) return; const h = setInterval(() => setGiay((performance.now() - r.current.bd) / 1000), 250); return () => clearInterval(h); }, [dang]);
  const tiep = () => setI((n) => { if (n + 1 >= cau.length) return n; r.current.moc[n + 1] = Math.round((performance.now() - r.current.bd) / 10) / 100; return n + 1; });
  const bat = async () => {
    try {
      const d = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (r.current.bo) { d.getTracks().forEach((x) => x.stop()); return; }
      const mt = KIEU_THU.find((k) => MediaRecorder.isTypeSupported(k)), mr = new MediaRecorder(d, { ...(mt ? { mimeType: mt } : {}), audioBitsPerSecond: 64_000 });
      Object.assign(r.current, { mr, dong: d, phan: [], bd: performance.now(), moc: [0], bo: false });
      mr.ondataavailable = (e) => { if (e.data.size) r.current.phan.push(e.data); };
      mr.onstop = () => {
        dongMic(); setDang(false);
        if (r.current.bo) return;
        const dai = (performance.now() - r.current.bd) / 1000; setGui(true);
        void xong(new Blob(r.current.phan, { type: mr.mimeType }), dai, r.current.moc.length === cau.length ? r.current.moc : []).finally(() => setGui(false));
      };
      mr.start(1000); setI(0); setGiay(0); setDang(true);
    } catch { dongMic(); bao(t.micKhong); }
  };
  return (
    <section className={s.thu} aria-label={t.gThu}>
      <p>{t.thuGiai}</p>
      <div className={s.loiThu} aria-live="polite"><p data-bat>{cau[i]}</p>{cau[i + 1] && <p>{cau[i + 1]}</p>}</div>
      <div className={s.hang}>
        {gui ? <span role="status">{t.dangGui}</span> : dang ? <>
          <button type="button" className={s.chinh} onClick={tiep} disabled={i + 1 >= cau.length}>{t.cauTiep} ({i + 1}/{cau.length})</button>
          <button type="button" className={s.phu} onClick={() => r.current.mr?.stop()}><Square size={16} fill="currentColor" aria-hidden /> {t.dungThu}, {chuGio(giay * 1000, false)}</button>
        </> : <button type="button" className={s.chinh} onClick={() => void bat()}><Mic size={18} aria-hidden /> {t.thu}</button>}
        {!gui && <button type="button" className={s.phu} onClick={() => { r.current.bo = true; if (r.current.mr?.state === 'recording') r.current.mr.stop(); huy(); }}>{dang ? t.huyThu : t.quayLai}</button>}
      </div>
    </section>
  );
}

function SoanTap({ t, cu, luuXong, bao }: { t: BoChu; cu: TapPodcast | null; luuXong: () => void; bao: (s: string) => void }) {
  const [ten, setTen] = useState(cu?.ten ?? ''), [loi, setLoi] = useState(cu?.loi ?? ''), [kieu, setKieu] = useState<TapPodcast['kieu']>(cu?.kieu ?? 'CHU'), [ban, setBan] = useState(false), [thu, setThu] = useState<number | null>(null), tep = useRef<HTMLInputElement>(null), ma = useRef(cu?.id ?? 0);
  const luu = async (): Promise<number | null> => {
    if (!ten.trim() || !loi.trim()) { bao(t.chuaDu); return null; }
    setBan(true);
    try { const d = { ten: ten.trim(), loi: loi.trim(), kieu }, k = ma.current ? await khongGianApi.suaTap(ma.current, d) : await khongGianApi.taoTap(d); ma.current = k.id; return k.id; } catch (e) { bao(cauLoi(e) ?? t.loi); return null; } finally { setBan(false); }
  };
  const gui = async (id: number, b: Blob, o: { giay?: number; moc?: number[] }) => { try { await khongGianApi.ganTieng(id, b, o); bao(t.daLuu); luuXong(); } catch (e) { bao(cauLoi(e) ?? t.loi); } };
  if (thu) return <MayThu t={t} loi={loi} bao={bao} huy={() => setThu(null)} xong={(b, giay, moc) => gui(thu, b, { giay, moc: moc.length ? moc : undefined })} />;
  return (
    <form className={s.soan} onSubmit={(e) => { e.preventDefault(); void luu().then((id) => { if (!id) return; if (kieu === 'THU') setThu(id); else { bao(t.daLuu); luuXong(); } }); }}>
      <label>{t.tenTap}<input type="text" maxLength={160} value={ten} onChange={(e) => setTen(e.target.value)} /></label>
      <label>{t.loiTap}<textarea maxLength={60000} placeholder={t.loiVD} value={loi} onChange={(e) => setLoi(e.target.value)} /></label>
      <p>{t.uoc(demChu(loi))}</p>
      <h3>{t.giong}</h3>
      <div className={s.chon} role="group" aria-label={t.giong}>{([['CHU', t.gChu], ['THU', t.gThu], ['CT', t.gCt]] as const).map(([k, n]) => <button key={k} type="button" aria-pressed={kieu === k} data-bat={kieu === k || undefined} onClick={() => setKieu(k)}>{n}</button>)}</div>
      {/* Chỗ nối với CT Studio: tập kiểu CT nằm chờ tiếng, gắn tệp qua POST /khong-gian/podcast/tap/:id/tieng. App sau này gọi đúng đường này. */}
      {kieu === 'CT' && <p>{t.ctGiai}</p>}
      <div className={s.hang}>
        <button type="submit" className={s.chinh} disabled={ban}>{kieu === 'THU' ? t.thu : t.luuTap}</button>
        {kieu !== 'CHU' && <button type="button" className={s.phu} disabled={ban} onClick={() => tep.current?.click()}>{t.ganTep}</button>}
        <input ref={tep} type="file" accept="audio/*,.webm,.m4a" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void luu().then(async (id) => { if (!id) return; bao(t.dangGui); await gui(id, f, { giay: await doDai(f) }); }); }} />
      </div>
    </form>
  );
}
function doDai(f: Blob): Promise<number | undefined> {
  return new Promise((ok) => { const a = document.createElement('audio'), u = URL.createObjectURL(f), x = (v?: number) => { URL.revokeObjectURL(u); ok(v); }; a.preload = 'metadata'; a.onloadedmetadata = () => x(Number.isFinite(a.duration) ? a.duration : undefined); a.onerror = () => x(); a.src = u; });
}

export default function BangPodcast({ t, lang, bao }: { t: BoChu; lang: 'vi' | 'en'; bao: (s: string) => void }) {
  const [xem, setXem] = useState<'nghe' | 'viet'>('nghe'), [ds, setDs] = useState<{ tap: TapGon[]; kenh: KenhPodcast[] } | null>(null), [hong, setHong] = useState(false), [sua, setSua] = useState<TapPodcast | null>(null), [xoa, setXoa] = useState(''), [link, setLink] = useState(''), [ban, setBan] = useState(false), [kenh, setKenh] = useState<{ k: KenhPodcast; tap: TapRss[] | null } | null>(null);
  const choi = useMayPodcast((x) => x.choi), dangKhoa = useMayPodcast((x) => x.tap?.khoa);
  const nap = useCallback(async () => { setHong(false); try { setDs(await khongGianApi.podcast()); } catch { setHong(true); } }, []);
  useEffect(() => { void nap(); chuanBiPodcast(); }, [nap]);
  const cuoi = useRef(0);
  /** Có tiếng thì phát NGAY trong cú bấm (iPhone đòi vậy), lời tới sau. Tập chỉ có chữ thì chờ lời, vì độ dài tính theo lời. */
  const moTap = async (x: TapGon) => {
    const lan = ++cuoi.current; if (x.tieng) void choi(cua(x, t));
    try { const d = await khongGianApi.docTap(x.id); if (lan !== cuoi.current) return; if (x.tieng) useMayPodcast.getState().ghepLoi(`t${x.id}`, d.loi, d.moc); else void choi(cua(d, t)); } catch (e) { if (lan === cuoi.current) bao(cauLoi(e) ?? t.loi); }
  };
  const suaTap = async (x: TapGon) => { const lan = ++cuoi.current; try { const d = await khongGianApi.docTap(x.id); if (lan === cuoi.current) { setSua(d); setXem('viet'); } } catch (e) { bao(cauLoi(e) ?? t.loi); } };
  const moKenh = async (k: KenhPodcast) => { setKenh({ k, tap: null }); try { const tap = await khongGianApi.tapKenh(k.id); setKenh((c) => (c?.k.id === k.id ? { k, tap } : c)); } catch (e) { setKenh(null); bao(cauLoi(e) ?? t.loi); } };
  const themKenh = async (e: React.FormEvent) => { e.preventDefault(); if (!link.trim() || ban) return; setBan(true); try { const r = await khongGianApi.themKenh(link.trim()); setLink(''); setKenh({ k: r.kenh, tap: r.tap }); void nap(); } catch (x) { bao(cauLoi(x) ?? t.loi); } finally { setBan(false); } };
  const haiLan = (k: string, f: () => Promise<unknown>) => { if (xoa !== k) { setXoa(k); return; } setXoa(''); void f().then(() => { setKenh(null); void nap(); }).catch((e: unknown) => bao(cauLoi(e) ?? t.loi)); };
  const ngay = (x: string | null) => (x ? new Date(x).toLocaleDateString(lang === 'en' ? 'en-GB' : 'vi-VN') : '');
  return (
    <>
      <div className={s.chon}><button type="button" aria-pressed={xem === 'nghe'} data-bat={xem === 'nghe' || undefined} onClick={() => { setXem('nghe'); setSua(null); }}>{t.nghe}</button><button type="button" aria-pressed={xem === 'viet'} data-bat={xem === 'viet' || undefined} onClick={() => { setSua(null); setXem('viet'); }}>{sua ? t.suaTap : t.viet}</button></div>
      {xem === 'viet' ? <SoanTap key={sua?.id ?? 0} t={t} cu={sua} bao={bao} luuXong={() => { setXem('nghe'); setSua(null); void nap(); }} /> : <>
        <DangNghe t={t} />
        {hong && <p role="alert" className={s.loiBao}>{t.loi} <button type="button" className={s.phu} onClick={() => void nap()}>{t.thuLai}</button></p>}
        {!ds && !hong && <p role="status">{t.dangTai}</p>}
        {ds && !kenh && <>
          {!ds.tap.length && !ds.kenh.length && <p>{t.podTrong}</p>}
          {ds.tap.length > 0 && <h3>{t.tapMinh}</h3>}
          <ul className={s.ds}>{ds.tap.map((x) => <li key={x.id} data-bat={dangKhoa === `t${x.id}` || undefined}>
            <button type="button" className={s.h} onClick={() => void moTap(x)}><b>{x.ten}</b><small>{x.tieng ? `${t.coTieng}${x.giay ? `, ${chuGio(x.giay * 1000, false)}` : ''}` : x.kieu === 'CT' ? t.choGiong : t.chiChu}</small></button>
            <button type="button" className={s.nho} onClick={() => void suaTap(x)}>{t.sua}</button>
            <button type="button" className={s.nho} aria-label={`${t.xoaTap}: ${x.ten}`} onClick={() => haiLan(`t${x.id}`, () => khongGianApi.xoaTap(x.id))}>{xoa === `t${x.id}` ? t.chacXoa : t.xoa}</button></li>)}</ul>
          {ds.kenh.length > 0 && <h3>{t.kenh}</h3>}
          <ul className={s.ds}>{ds.kenh.map((k) => <li key={k.id}><button type="button" className={s.h} onClick={() => void moKenh(k)}><b>{k.ten}</b><small>{k.url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}</small></button></li>)}</ul>
          <form className={s.o} onSubmit={(e) => void themKenh(e)}><input type="url" inputMode="url" aria-label={t.danRss} placeholder={t.danRss} value={link} onChange={(e) => setLink(e.target.value)} /><button className={s.phu} type="submit" disabled={ban || !link.trim()}>{ban ? t.dangTai : t.them}</button></form>
          <p>{t.rssGiai}</p>
        </>}
        {kenh && <>
          <div className={s.podDau}><button type="button" className={s.tron} aria-label={t.quayLai} onClick={() => setKenh(null)}><ChevronLeft size={22} aria-hidden /></button><div><b>{kenh.k.ten}</b></div><button type="button" className={s.nho} onClick={() => haiLan(`k${kenh.k.id}`, () => khongGianApi.xoaKenh(kenh.k.id))}>{xoa === `k${kenh.k.id}` ? t.chacXoa : t.boTheoDoi}</button></div>
          {!kenh.tap ? <p role="status">{t.dangTai}</p> : <ul className={s.ds}>{kenh.tap.map((x) => <li key={x.id} data-bat={dangKhoa === x.id || undefined}><button type="button" className={s.h} onClick={() => { cuoi.current++; void choi({ khoa: x.id, ten: x.ten, nguon: kenh.k.ten, url: x.url, giay: x.giay, loi: null, moc: null }); }}><b>{x.ten}</b><small>{[ngay(x.ngay), x.giay ? chuGio(x.giay * 1000, false) : ''].filter(Boolean).join(', ')}</small></button></li>)}</ul>}
        </>}
      </>}
    </>
  );
}
