'use client';
/**
 * Đọc (DOCNGHE2912): danh sách gom theo cấp dễ → khó, có tựa Việt, giới thiệu, lọc cấp (`?level=` từ lộ trình vẫn dùng được) → màn đọc.
 * Bài hình: XemHinh.tsx. Bài chữ: BaiDoc.tsx. Câu hỏi: CauHoi.tsx. Dữ liệu cũ chưa soạn thêm vẫn hiện bình thường (lib/baiDoc.ts tự lùi).
 */
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, ListChecks, Newspaper } from 'lucide-react';
import { fetchAllPages, languageApi } from '@/lib/language-api';
import { getImageUrl } from '@/lib/utils';
import type { ReadingArticle } from '@/types/language';
import { CardsSkeleton, EmptyState, SectionShell, usePrefersReducedMotion } from '@/components/language/primitives';
import { capCss, css as c, moTaCap } from '@/components/language/ctl/chung';
import { cacCap, gomCap, locCap, moBai, phutDoc, thuocCap, type BaiMo, type NnDoc } from '@/lib/baiDoc';
import { khoBaiDoc, khoaBaiDoc } from '@/lib/ctlanguage/khoTrinhDuyet';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { CHU_NGHE_DOC } from '@/app/language/chu/ngheDoc';
import { BaiDoc } from './BaiDoc';
import { CauHoi } from './CauHoi';
import { ImageReader } from './XemHinh';
import s from './doc.module.css';

type Bai = ReadingArticle & { mo: BaiMo };
const tiengCua = (code: string): NnDoc => (code === 'ja' || code === 'zh' ? code : 'en');

export default function ReadingPage() {
  const tx = useChu(CHU_NGHE_DOC);
  const nt = useTieng();
  const code = String(useParams().code);
  const nn = tiengCua(code);
  const reduced = usePrefersReducedMotion();
  const [goc, setGoc] = useState<ReadingArticle[] | null>(null);
  const [loi, setLoi] = useState(false);
  const [lan, setLan] = useState(0);
  const [cap, setCap] = useState<string | null>(null);
  const [mo, setMo] = useState<number | null>(null);
  const diem = khoBaiDoc.useGiaTri();

  useEffect(() => { const lv = new URLSearchParams(window.location.search).get('level'); if (lv) setCap(thuocCap(lv)[0] ?? null); }, []);
  useEffect(() => {
    let con = true;
    setLoi(false);
    fetchAllPages(async ({ page, limit }) => (await languageApi.reading(code, { page, limit })).data.data ?? [])
      .then((ds) => { if (con) setGoc(ds); }).catch(() => { if (con) setLoi(true); });
    return () => { con = false; };
  }, [code, lan]);

  const ds = useMemo<Bai[] | null>(() => goc?.map((b) => ({ ...b, mo: moBai(b, nn) })) ?? null, [goc, nn]);
  const nhom = useMemo(() => gomCap(ds ?? []), [ds]);
  const thuTu = useMemo(() => nhom.flatMap((g) => g.bai), [nhom]);
  const caps = useMemo(() => cacCap(ds ?? []), [ds]);
  const bai = thuTu.find((b) => b.id === mo);
  const ke = bai ? thuTu[thuTu.indexOf(bai) + 1] : undefined;
  const vao = (id: number | null) => { setMo(id); window.scrollTo({ top: 0 }); };
  // Tựa tiếng Anh ở giao diện tiếng Anh thì không cần dòng nghĩa Việt.
  const viet = (x?: string) => (nt === 'en' && nn === 'en' ? undefined : x);

  let than: React.ReactNode;
  if (loi) than = <div className={c.loi}>{tx.loiTaiBaiDoc} <button type="button" style={{ textDecoration: 'underline', fontWeight: 700 }} onClick={() => setLan(lan + 1)}>{tx.thuLai}</button></div>;
  else if (!ds) than = <CardsSkeleton count={6} />;
  else if (bai) {
    than = (
      <div style={capCss(bai.level ?? '')}>
        <button type="button" className={c.back} onClick={() => vao(null)}><ArrowLeft size={18} aria-hidden /> {tx.danhSach}</button>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
          {bai.level ? <span className={c.capTag}>{bai.level}</span> : null}
          {bai.level ? <span className={c.note}>{moTaCap(bai.level, nt)}</span> : null}
        </div>
        <h2 className={s.tua} lang={nn === 'zh' ? 'zh-CN' : nn}>{bai.title}</h2>
        {viet(bai.mo.tuaViet) ? <p className={s.tuaViet}>{bai.mo.tuaViet}</p> : null}
        {viet(bai.mo.gioiThieu) ? <p className={s.gioi}>{bai.mo.gioiThieu}</p> : null}
        {bai.type === 'IMAGE_LIST' ? <ImageReader images={bai.images ?? []} reduced={reduced} /> : <BaiDoc key={bai.id} bai={bai.mo} nn={nn} cap={bai.level} />}
        <CauHoi key={`q${bai.id}`} cau={bai.questions ?? []} code={code} nn={nn} idBai={bai.id} />
        {ke ? <div className={s.phu}><button type="button" className={`${c.btn} ${c.btnPhu}`} style={{ maxWidth: '100%' }} onClick={() => vao(ke.id)}>{tx.baiKe(ke.title)} <ArrowRight size={18} aria-hidden /></button></div> : null}
      </div>
    );
  } else if (!ds.length) than = <EmptyState emoji="📰" title={tx.chuaCoBaiDoc} hint={tx.chuaCoBaiDocMo} />;
  else {
    const hien = gomCap(locCap(thuTu, cap));
    than = (
      <>
        <p className={s.gioi}>{tx.moTaDoc}</p>
        {caps.length > 1 || cap ? (
          <div className={s.loc} role="group" aria-label={tx.locCap}>
            {[null, ...caps].map((x) => (
              <button key={x ?? 'tat-ca'} type="button" className={c.chip} aria-pressed={cap === x} data-on={cap === x || undefined} onClick={() => setCap(x)}>
                {x ?? tx.tatCaCap} <span className={c.chipSo}>{locCap(thuTu, x).length}</span></button>
            ))}
          </div>
        ) : null}
        {!hien.length ? <p className={c.trong}>{tx.capChuaCoBai}</p> : hien.map((g) => (
          <section key={g.cap ?? 'le'} className={s.nhom}>
            <h2 className={s.nhomDau}>{g.cap ? <><span className={c.capTag} style={capCss(g.cap)}>{g.cap}</span> {moTaCap(g.cap, nt)}</> : tx.chuaGhiCap}</h2>
            <ul className={c.grid} style={{ listStyle: 'none', padding: 0 }}>
              {g.bai.map((b) => {
                const d = diem[khoaBaiDoc(code, b.id)];
                return (
                  <li key={b.id}>
                    <button type="button" className={s.the} onClick={() => vao(b.id)}>
                      {b.type === 'IMAGE_LIST' && b.images?.[0] ? <span className={s.hinhNho}><Image src={getImageUrl(b.images[0])} alt="" fill sizes="64px" className="object-cover" /></span> : null}
                      <span className={c.minh}>
                        <span className={s.theTua} style={{ display: 'block' }} lang={nn === 'zh' ? 'zh-CN' : nn}>{b.title}</span>
                        {viet(b.mo.tuaViet) ? <span className={s.theViet} style={{ display: 'block' }}>{b.mo.tuaViet}</span> : null}
                        {viet(b.mo.gioiThieu) ? <span className={s.theMo} style={{ display: 'block' }}>{b.mo.gioiThieu}</span> : null}
                        <span className={s.theMeta}>
                          {b.type === 'IMAGE_LIST' ? <span>{tx.soHinh(b.images?.length ?? 0)}</span> : <span><Clock size={14} /> {tx.soPhut(phutDoc(b.mo, nn))}</span>}
                          {b.questions?.length ? <span><ListChecks size={14} /> {tx.soCau2(b.questions.length)}</span> : null}
                          {d != null ? <span className={s.xong}><CheckCircle2 size={14} /> {tx.daNopDiem(d)}</span> : null}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </>
    );
  }
  return <SectionShell code={code} title={tx.doc} icon={<Newspaper />}><div className={c.root} data-ctl-root>{than}</div></SectionShell>;
}
