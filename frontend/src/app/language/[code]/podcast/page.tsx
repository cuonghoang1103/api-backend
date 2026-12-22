'use client';

/**
 * Podcast theo cấp — bản web của app CT Language (`Modules/Podcast/PodcastCTL.swift`), 24/11/2026.
 * Danh mục (Đời sống · Podcast chia sẻ · Software Engineering · Công sở) → tập gom theo cấp dễ → khó.
 * Tiến độ "đã nghe xong + điểm" lưu trên trình duyệt (app cũng lưu trên máy — chưa có tuyến đồng bộ).
 */
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Briefcase, CheckCircle2, Clock, Code2, Home, MessageSquareText, Mic, PlayCircle, Users } from 'lucide-react';
import { KhungCTL, capCss, css as s, moTaCap } from '@/components/language/ctl/chung';
import { apiPodcast, loiMang, nnTuCode, type DanhSachPodcast } from '@/lib/ctlanguage/api';
import { khoPodcast } from '@/lib/ctlanguage/khoTrinhDuyet';
import { tenTieng, useChu, useTieng } from '@/app/language/chu/chung';
import { tenNoiDung } from '@/app/language/chu/tenNoiDung';
import { useNoiDung } from '@/app/language/chu/noiDung';
import { CHU_NGHE_DOC } from '@/app/language/chu/ngheDoc';

const ICON_DM: Record<string, typeof Home> = { 'doi-song': Home, 'chia-se': Mic, 'phan-mem': Code2, 'cong-viec': Briefcase };
const KHOA_DM = 'ctl:podcast:danh-muc';

export default function PodcastPage() {
  const tx = useChu(CHU_NGHE_DOC);
  const nt = useTieng();
  const nd = useNoiDung('podcast');
  /** Dòng nghĩa của tên tập. Tập tiếng Anh ở giao diện EN: tên gốc đã là tiếng Anh nên không lặp lại. */
  const nghiaTen = (t: { nn: string; tieuDeViet: string }) => (nt === 'en' && t.nn === 'en' ? '' : nd(t.tieuDeViet));
  const code = String(useParams().code);
  const nn = nnTuCode(code);
  const [dm, setDm] = useState('doi-song');
  const [ds, setDs] = useState<DanhSachPodcast | null>(null);
  const [loiGoc, setLoi] = useState<unknown>(null);
  const loi = loiGoc ? loiMang(loiGoc, nt) : null;
  const td = khoPodcast.useGiaTri();

  useEffect(() => { try { const v = localStorage.getItem(KHOA_DM); if (v) setDm(v); } catch { /* bỏ qua */ } }, []);
  useEffect(() => {
    if (!nn) return;
    let song = true;
    setLoi(null);
    apiPodcast.danhSach(nn, dm).then((d) => song && setDs(d)).catch((e) => song && setLoi(e));
    return () => { song = false; };
  }, [nn, dm]);

  const tatCa = useMemo(() => ds?.cap.flatMap((g) => g.tap) ?? [], [ds]);
  const tiep = tatCa.find((t) => !td.xong.includes(t.id));
  const xongDm = tatCa.filter((t) => td.xong.includes(t.id)).length;

  if (!nn) {
    return <KhungCTL code={code} dangO="podcast" tieuDe="Podcast"><div className={s.trong}>{tx.podcastCo}</div></KhungCTL>;
  }

  return (
    <KhungCTL code={code} dangO="podcast" tieuDe={`Podcast · ${tenTieng(nn, nt)}`}>
      <p className={s.eyebrow}>{tx.ngheDeHoc(tenTieng(nn, nt))}</p>
      <h1 className={s.h1}>{tx.podcastTheoCap}</h1>
      <p className={s.lede}>{tx.podcastMo}</p>

      <div className={s.section}>
        <div className={s.chips} role="tablist" aria-label={tx.danhMuc}>
          {(ds?.danhMuc ?? [{ ma: 'doi-song', ten: tx.doiSong, moTa: '', bieuTuong: '', soTap: 0 }]).map((d) => {
            const Ico = ICON_DM[d.ma] ?? MessageSquareText;
            return (
              <button key={d.ma} type="button" role="tab" aria-selected={d.ma === dm} className={s.chip} data-on={d.ma === dm || undefined}
                onClick={() => { setDm(d.ma); try { localStorage.setItem(KHOA_DM, d.ma); } catch { /* bỏ qua */ } }}>
                <Ico size={15} /> {tenNoiDung(d.ten, nt)} {d.soTap ? <span className={s.chipSo}>{d.soTap}</span> : null}
              </button>
            );
          })}
        </div>
        {ds?.danhMuc.find((d) => d.ma === dm)?.moTa ? <p className={s.note} style={{ marginTop: 10 }}>{tenNoiDung(ds.danhMuc.find((d) => d.ma === dm)!.moTa, nt)}</p> : null}
      </div>

      {loi ? <div className={s.loi} style={{ marginTop: 24 }}>{loi}</div> : null}
      {!ds && !loi ? <div className={s.trong}>{tx.dangTaiTap}</div> : null}

      {ds && tiep ? (
        <div className={s.section}>
          <Link href={`/language/${code}/podcast/${tiep.id}`} className={`${s.card} ${s.cardPad}`} style={{ display: 'flex', alignItems: 'center', gap: 14, ...capCss(tiep.cap) }}>
            <span className={s.bia}><PlayCircle size={26} /></span>
            <div className={s.minh}>
              <div className={s.note}>{xongDm ? tx.daNgheTiep(xongDm, tatCa.length) : tx.tuTapDau}</div>
              <div className={s.epTitle}>{tiep.tieuDe}</div>
              <div className={s.epViet}>{[tiep.cap, nghiaTen(tiep)].filter(Boolean).join(' · ')}</div>
            </div>
            <span className={s.btn}>{tx.ngheNut}</span>
          </Link>
        </div>
      ) : null}

      {ds?.cap.map((g) => (
        <section key={g.cap} className={s.section}>
          <div className={s.sectionHead}>
            <h2 className={s.h2}><span className={s.capTag} style={capCss(g.cap)}>{g.cap}</span> {moTaCap(g.cap, nt)}</h2>
            <span className={s.note}>{tx.tapDaNghe(g.tap.filter((t) => td.xong.includes(t.id)).length, g.tap.length)}</span>
          </div>
          <div className={s.grid}>
            {g.tap.map((t) => {
              const xong = td.xong.includes(t.id);
              const Ico = ICON_DM[t.danhMuc ?? 'doi-song'] ?? Mic;
              return (
                <Link key={t.id} href={`/language/${code}/podcast/${t.id}`} className={s.epCard} style={capCss(t.cap) as CSSProperties}>
                  <span className={s.bia}><Ico size={22} /><span className={s.biaCap}>{tx.tapSo(t.so)}</span></span>
                  <div className={s.epBody}>
                    <div className={`${s.epTitle} ${s.ten2}`}>{t.tieuDe}</div>
                    {nghiaTen(t) ? <div className={s.epViet}>{nghiaTen(t)}</div> : null}
                    <div className={s.epMeta}>
                      <span><Clock size={13} /> {tx.soPhut(t.phut)}</span>
                      <span><MessageSquareText size={13} /> {tx.cauVaTu(t.soDong, t.soTu)}</span>
                      {t.nguoi.length ? <span><Users size={13} /> {t.nguoi.join(', ')}</span> : null}
                      {xong ? <span className={s.xong}><CheckCircle2 size={13} /> {tx.daNghe(td.diem[t.id] != null ? ` · ${td.diem[t.id]}%` : '')}</span> : null}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      {ds && !ds.cap.length ? <div className={s.trong}>{tx.chuaCoTap}</div> : null}
    </KhungCTL>
  );
}
