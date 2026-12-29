'use client';
/** Màn một bài nghe riêng của mục Nghe: trình phát hoặc video, lời gốc chạm từ để tra, lời dịch từng câu, câu hỏi có lời giải. Không ghi tiến độ. */
import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Languages, XCircle } from 'lucide-react';
import { capCss, css as c, moTaCap, TraNhanh } from '@/components/language/ctl/chung';
import { ChuDoc } from '@/components/language/ctl/ChuDoc';
import { tachCau, type NnDoc } from '@/lib/baiDoc';
import { getMediaUrl } from '@/lib/utils';
import { getYouTubeId } from '@/lib/videoEmbed';
import type { ListeningItem, ListeningQuestion } from '@/types/language';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { GhiChuTiengViet } from '@/app/language/chu/GhiChuTiengViet';
import { CHU_NGHE_DOC } from '@/app/language/chu/ngheDoc';
import d from '../reading/doc.module.css';
import { AudioPlayer } from './PhatTep';

export function BaiNghe({ bai, nn, ve }: { bai: ListeningItem; nn: NnDoc; ve: () => void }) {
  const tx = useChu(CHU_NGHE_DOC);
  const nt = useTieng();
  const [loi, setLoi] = useState(false);
  const [dich, setDich] = useState(false);
  const [tra, setTra] = useState<string | null>(null);
  const cau = useMemo(() => tachCau(bai.transcript ?? '', nn), [bai, nn]);
  const viet = useMemo(() => tachCau(bai.translation ?? '', 'en'), [bai]);
  const khop = cau.length > 0 && cau.length === viet.length;
  const yt = bai.sourceType === 'YOUTUBE' ? getYouTubeId(bai.youtubeUrl) : null;
  // Tệp nghe là địa chỉ công khai trên kho: dùng thẳng. Đừng đưa bai.id vào getMediaUrl, tham số đó đi đường phát nhạc.
  const tep = bai.sourceType === 'UPLOAD' && bai.audioUrl ? (bai.audioUrl.startsWith('http') ? bai.audioUrl : getMediaUrl(bai.audioUrl, null)) : null;

  return (
    <div style={capCss(bai.level?.split(/[-–]/)[0] ?? '')}>
      <button type="button" className={c.back} onClick={ve}><ArrowLeft size={18} aria-hidden /> {tx.dsBaiNghe}</button>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
        {bai.level ? <><span className={c.capTag}>{bai.level}</span> <span className={c.note}>{moTaCap(bai.level.split(/[-–]/)[0]!, nt)}</span></> : null}
      </div>
      <h2 className={d.tua} style={{ marginBottom: 14 }}>{bai.title}</h2>
      {tep ? <AudioPlayer src={tep} /> : yt ? (
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
          <iframe src={`https://www.youtube.com/embed/${yt}`} title={bai.title} allowFullScreen className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
        </div>
      ) : <p className={c.note}>{tx.chuaCoAm}</p>}

      {cau.length ? (
        <section className={d.phu}>
          <div className={d.thanh} style={{ marginTop: 0 }}>
            <button type="button" className={c.chip} aria-pressed={loi} data-on={loi || undefined} onClick={() => setLoi(!loi)}>{loi ? <EyeOff size={16} /> : <Eye size={16} />} {loi ? tx.anLoi : tx.hienTranscript}</button>
            {viet.length ? <button type="button" className={c.chip} aria-pressed={dich} data-on={dich || undefined} onClick={() => { setDich(!dich); setLoi(true); }}><Languages size={16} /> {dich ? tx.anDich : tx.hienBanDich}</button> : null}
          </div>
          {!loi ? <p className={c.note}>{tx.ngheRoiMo}</p> : (
            <div className={d.bai}>
              {cau.map((x, i) => (
                <div key={i} className={d.dong} style={{ display: 'block' }}>
                  <ChuDoc goc={x} nn={nn} hienDoc onTu={setTra} />
                  {dich && khop ? <div className={d.viet}>{viet[i]}</div> : null}
                </div>
              ))}
              {dich && !khop ? <div className={d.viet} style={{ marginTop: 12 }}>{bai.translation}</div> : null}
            </div>
          )}
        </section>
      ) : yt ? <p className={c.note} style={{ marginTop: 14 }}>{tx.videoKhongLoi}</p> : null}

      {bai.questions?.length ? (
        <section className={d.phu}>
          <h2 className={c.h2}>{tx.cauHoi}</h2>
          {bai.questions.map((q, i) => <CauNghe key={i} q={q} so={i + 1} />)}
        </section>
      ) : null}
      {tra ? <TraNhanh chu={tra} nn={nn} dong={() => setTra(null)} /> : null}
    </div>
  );
}

function CauNghe({ q, so }: { q: ListeningQuestion; so: number }) {
  const tx = useChu(CHU_NGHE_DOC);
  const [chon, setChon] = useState<number | null>(null);
  const [mo, setMo] = useState(false);
  const chonDuoc = !!q.options && q.options.length > 1 && q.correctIndex != null && !!q.options[q.correctIndex];
  const dung = chon === q.correctIndex;
  return (
    <div className={d.hoi}>
      <div className={d.hoiChu}>{so}. {q.question}</div>
      {chonDuoc ? (
        <div className={d.pas}>
          {q.options!.map((o, j) => {
            const kq = chon == null ? undefined : j === q.correctIndex ? 'dung' : chon === j ? 'sai' : undefined;
            return (
              <button key={j} type="button" className={d.pa} data-kq={kq} disabled={chon != null} onClick={() => setChon(j)}>
                <b>{String.fromCharCode(65 + j)}</b><span className={c.minh}>{o}</span>
                {kq === 'dung' ? <CheckCircle2 size={20} color="var(--lh-ok)" aria-hidden /> : kq === 'sai' ? <XCircle size={20} color="var(--lh-bad)" aria-hidden /> : null}
              </button>
            );
          })}
        </div>
      ) : !mo ? <button type="button" className={c.chip} style={{ marginTop: 10 }} onClick={() => setMo(true)}><Eye size={15} /> {tx.hienDapAn}</button> : <div className={d.giai}>{q.answer || '…'}</div>}
      {chonDuoc && chon != null ? (
        <div className={d.giai} data-sai={!dung || undefined} role="status">
          <b>{dung ? tx.chinhXac : tx.chuaDung(String.fromCharCode(65 + q.correctIndex!))}</b> {q.explanation ?? q.answer}
          <GhiChuTiengViet chu={q.explanation} className={c.note} />
          {!dung ? <div><button type="button" className={`${c.chip} ${c.chipNho}`} style={{ marginTop: 8 }} onClick={() => setChon(null)}>{tx.lamLai}</button></div> : null}
        </div>
      ) : null}
    </div>
  );
}
