'use client';
/**
 * Nghe (DOCNGHE2912): bài nghe riêng của mục này (bảng LangListeningItem) + các tập trong kho Podcast, gom chung theo cấp dễ → khó.
 * Tập podcast chỉ được DẪN tới trang của nó (`/podcast/<id>`: lời, cách đọc, dịch, tốc độ, câu hỏi); không chép dữ liệu sang đây.
 */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CheckCircle2, Clock, Headphones, ListChecks, MessageSquareText, PlayCircle, Radio } from 'lucide-react';
import { fetchAllPages, languageApi } from '@/lib/language-api';
import { apiPodcast, nnTuCode, type TomTatTapPodcast } from '@/lib/ctlanguage/api';
import { khoPodcast } from '@/lib/ctlanguage/khoTrinhDuyet';
import { cacCap, gomCap, locCap, thuocCap, type NnDoc } from '@/lib/baiDoc';
import { moBaiNghe } from '@/lib/baiNghe';
import type { ListeningItem } from '@/types/language';
import { CardsSkeleton, EmptyState, SectionShell } from '@/components/language/primitives';
import { capCss, css as c, moTaCap } from '@/components/language/ctl/chung';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { tenNoiDung } from '@/app/language/chu/tenNoiDung';
import { useNoiDung } from '@/app/language/chu/noiDung';
import { CHU_NGHE_DOC } from '@/app/language/chu/ngheDoc';
import d from '../reading/doc.module.css';
import { BaiNghe } from './BaiNghe';

/** Một dòng trong danh sách: bài nghe riêng, hoặc một tập podcast. */
type Muc = { level: string | null; rieng?: ListeningItem; tap?: TomTatTapPodcast };
/** Chưa lọc cấp thì mỗi cấp bày chừng này, còn lại sau một nút. */
const BAY = 6;

export default function ListeningPage() {
  const tx = useChu(CHU_NGHE_DOC);
  const nt = useTieng();
  const nd = useNoiDung('podcast');
  const code = String(useParams().code);
  const nn = nnTuCode(code);
  const [rieng, setRieng] = useState<ListeningItem[] | null>(null);
  const [tap, setTap] = useState<TomTatTapPodcast[] | null>(null);
  const [hong, setHong] = useState({ rieng: false, tap: false });
  const [lan, setLan] = useState(0);
  const [cap, setCap] = useState<string | null>(null);
  const [mo, setMo] = useState<number | null>(null);
  const td = khoPodcast.useGiaTri();

  useEffect(() => { const lv = new URLSearchParams(window.location.search).get('level'); if (lv) setCap(thuocCap(lv)[0] ?? null); }, []);
  useEffect(() => {
    let con = true;
    setHong({ rieng: false, tap: false }); setRieng(null); setTap(null);
    fetchAllPages(async ({ page, limit }) => (await languageApi.listening(code, { page, limit })).data.data ?? [])
      .then((x) => { if (con) setRieng(x); }).catch(() => { if (con) { setRieng([]); setHong((h) => ({ ...h, rieng: true })); } });
    if (!nn) setTap([]);
    else apiPodcast.danhSach(nn, 'tat-ca').then((x) => { if (con) setTap(x.cap.flatMap((g) => g.tap)); }).catch(() => { if (con) { setTap([]); setHong((h) => ({ ...h, tap: true })); } });
    return () => { con = false; };
  }, [code, nn, lan]);

  const ds = useMemo<Muc[]>(() => [...(rieng ?? []).map((x) => ({ level: x.level ?? null, rieng: x })), ...(tap ?? []).map((x) => ({ level: x.cap, tap: x }))], [rieng, tap]);
  const caps = useMemo(() => cacCap(ds), [ds]);
  const nhom = useMemo(() => gomCap(locCap(ds, cap)), [ds, cap]);
  const chon = rieng?.find((x) => x.id === mo);
  const vao = (id: number | null) => { setMo(id); window.scrollTo({ top: 0 }); };
  const baoHong = hong.rieng || hong.tap ? (
    <div className={c.loi} style={{ marginTop: 14 }}>{tx.loiTaiDs}. <button type="button" style={{ textDecoration: 'underline', fontWeight: 700 }} onClick={() => setLan(lan + 1)}>{tx.thuLai}</button></div>
  ) : null;

  let than: React.ReactNode;
  if (!rieng || !tap) than = <CardsSkeleton />;
  else if (chon) than = <BaiNghe key={chon.id} bai={chon} nn={(nn ?? 'en') as NnDoc} ve={() => vao(null)} />;
  else if (!ds.length) than = baoHong ?? <EmptyState emoji="🎧" title={tx.chuaCoBaiNghe} hint={tx.chuaCoBaiNgheMo} />;
  else {
    than = (
      <>
        <p className={d.gioi}>{tx.moTaNghe}</p>
        {baoHong}
        {caps.length > 1 || cap ? (
          <div className={d.loc} role="group" aria-label={tx.locCap}>
            {[null, ...caps].map((x) => (
              <button key={x ?? 'tat-ca'} type="button" className={c.chip} aria-pressed={cap === x} data-on={cap === x || undefined} onClick={() => setCap(x)}>
                {x ?? tx.tatCaCap} <span className={c.chipSo}>{locCap(ds, x).length}</span></button>
            ))}
          </div>
        ) : null}
        {!nhom.length ? <p className={c.trong}>{tx.capChuaCoBai}</p> : nhom.map((g) => (
          <section key={g.cap ?? 'le'} className={d.nhom}>
            <h2 className={d.nhomDau}>{g.cap ? <><span className={c.capTag} style={capCss(g.cap)}>{g.cap}</span> {moTaCap(g.cap, nt)}</> : tx.chuaGhiCap}</h2>
            <ul className={c.grid} style={{ listStyle: 'none', padding: 0 }}>
              {(cap ? g.bai : g.bai.slice(0, BAY)).map((m) => <li key={m.tap?.id ?? `r${m.rieng!.id}`}>{m.tap ? theTap(m.tap) : theRieng(m.rieng!)}</li>)}
            </ul>
            {!cap && g.cap && g.bai.length > BAY ? <button type="button" className={c.chip} style={{ marginTop: 10 }} onClick={() => { setCap(g.cap); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{tx.xemCaCap(g.bai.length, g.cap)}</button> : null}
          </section>
        ))}
      </>
    );
  }
  return <SectionShell code={code} title={tx.nghe} icon={<Headphones size={26} />}><div className={c.root} data-ctl-root>{than}</div></SectionShell>;

  function theTap(t: TomTatTapPodcast) {
    const nghia = nt === 'en' && t.nn === 'en' ? '' : nd(t.tieuDeViet);
    return (
      <Link href={`/language/${code}/podcast/${t.id}`} className={d.the} style={capCss(t.cap)}>
        <span style={{ flex: 'none', marginTop: 2, color: 'var(--lh-accent)' }}><Radio size={24} aria-hidden /></span>
        <span className={c.minh}>
          <span className={d.theTua} style={{ display: 'block' }} lang={t.nn === 'zh' ? 'zh-CN' : t.nn}>{t.tieuDe}</span>
          {nghia ? <span className={d.theViet} style={{ display: 'block' }}>{nghia}</span> : null}
          <span className={d.theMeta}>
            <span>{t.cap} · Podcast · {tenNoiDung(t.chuDe, nt)}</span>
            <span><Clock size={14} aria-hidden /> {tx.soPhut(t.phut)}</span>
            <span><MessageSquareText size={14} aria-hidden /> {tx.cauVaTu(t.soDong, t.soTu)}</span>
            {td.xong.includes(t.id) ? <span className={d.xong}><CheckCircle2 size={14} aria-hidden /> {tx.daNghe(td.diem[t.id] != null ? ` · ${td.diem[t.id]}%` : '')}</span> : null}
          </span>
        </span>
      </Link>
    );
  }
  function theRieng(x: ListeningItem) {
    const { tuaViet } = moBaiNghe(x);
    return (
      <button type="button" className={d.the} onClick={() => vao(x.id)}>
        <span style={{ flex: 'none', marginTop: 2, color: 'var(--lh-accent)' }}><PlayCircle size={24} aria-hidden /></span>
        <span className={c.minh}>
          <span className={d.theTua} style={{ display: 'block' }}>{x.title}</span>
          {tuaViet && nt === 'vi' ? <span className={d.theViet} style={{ display: 'block' }}>{tuaViet}</span> : null}
          <span className={d.theMeta}>
            <span>{[x.level, x.sourceType === 'YOUTUBE' ? 'YouTube' : tx.baiNgheNgan].filter(Boolean).join(' · ')}</span>
            {x.transcript ? <span>{tx.coLoi}</span> : null}
            {x.questions?.length ? <span><ListChecks size={14} aria-hidden /> {tx.soCau2(x.questions.length)}</span> : null}
          </span>
        </span>
      </button>
    );
  }
}
