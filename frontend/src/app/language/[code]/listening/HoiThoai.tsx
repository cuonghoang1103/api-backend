'use client';
/**
 * Bài nghe dạng hội thoại (Trung, Nhật): nghe cả bài hoặc từng lời, mỗi người một giọng, đọc bằng bộ phát chung như Podcast nên không cần
 * tệp tiếng. Lời giấu sẵn để nghe trước; mở từng lời hoặc cả bài. Không ghi tiến độ.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Languages, Pause, Play, PlayCircle, SkipBack, SkipForward, Snail, Square, Volume2 } from 'lucide-react';
import { BaoThanhNghe } from '@/components/language/ctl/BaoThanhNghe';
import { getRate, onRate, setRate, stopAudio, type Voice } from '@/components/sach-hoc/audio';
import { css as c, phat } from '@/components/language/ctl/chung';
import { ChuDoc } from '@/components/language/ctl/ChuDoc';
import { clipLoi, type HoiThoai as Goi } from '@/lib/baiNghe';
import type { NnDoc } from '@/lib/baiDoc';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { CHU_NGHE_DOC } from '@/app/language/chu/ngheDoc';
import d from '../reading/doc.module.css';

const TOC = [0.6, 0.75, 0.9, 1, 1.15, 1.3];
type Dang = { kieu: 'ca' | 'cau' | 'cham'; i: number } | null;

export function HoiThoai({ h, nn, onTu, nhan }: { h: Goi; nn: NnDoc; onTu: (tu: string) => void; nhan: ReadonlySet<string> }) {
  const tx = useChu(CHU_NGHE_DOC);
  const nt = useTieng();
  const [loi, setLoi] = useState(false);
  const [mo, setMo] = useState<ReadonlySet<number>>(new Set());
  const [cachDoc, setCachDoc] = useState(true);
  const [dich, setDich] = useState(false);
  const [toc, setToc] = useState(1);
  const [dang, setDang] = useState<Dang>(null);
  const [cho, setCho] = useState(0);
  const luot = useRef(0);
  const n = h.dong.length;

  useEffect(() => { setToc(getRate()); return onRate(setToc); }, []);
  useEffect(() => () => stopAudio(), [h]);

  const phatTu = useCallback((kieu: 'ca' | 'cau' | 'cham', tu: number) => {
    const i = Math.max(0, Math.min(tu, n - 1));
    const my = ++luot.current;
    const clips = (kieu === 'ca' ? h.dong.slice(i) : [h.dong[i]!]).map((x) => ({ ...clipLoi(h, x, nn), toc: kieu === 'cham' ? 0.7 : undefined }));
    // Gọi phát trước rồi mới bật đèn: lượt cũ báo xong ngay trong lời gọi này.
    void phat(clips.map((x) => ({ ...x, voice: x.voice as Voice })), () => { if (luot.current === my) setDang(null); },
      { gapMs: 450, onClip: (j) => { if (luot.current === my) { setDang({ kieu, i: i + j }); setCho(i + j); } } });
    setDang({ kieu, i });
    setCho(i);
  }, [h, nn, n]);
  const bam = (kieu: 'cau' | 'cham', i: number) => (dang?.kieu === kieu && dang.i === i ? stopAudio() : phatTu(kieu, i));

  useEffect(() => { if (dang?.kieu === 'ca') document.getElementById(`loi-${dang.i}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [dang]);

  const ca = dang?.kieu === 'ca';
  return (
    <>
      <div className={d.thanh} style={{ marginTop: 0 }}>
        <button type="button" className={c.chip} aria-pressed={loi} data-on={loi || undefined} onClick={() => { setLoi(!loi); setMo(new Set()); if (loi) setDich(false); }}>
          {loi ? <EyeOff size={16} /> : <Eye size={16} />} {loi ? tx.anLoi : tx.hienTranscript}</button>
        <button type="button" className={c.chip} aria-pressed={dich} data-on={dich || undefined} onClick={() => { if (!dich) setLoi(true); setDich(!dich); }}>
          <Languages size={16} /> {dich ? tx.anDich : tx.hienBanDich}</button>
        <button type="button" className={c.chip} aria-pressed={cachDoc} data-on={cachDoc || undefined} onClick={() => setCachDoc(!cachDoc)}>
          {cachDoc ? <Eye size={16} /> : <EyeOff size={16} />} {nn === 'ja' ? 'Furigana' : 'Pinyin'}</button>
      </div>
      <p className={c.note} style={{ marginBottom: 10 }}>{loi ? tx.huongDanTu : tx.ngheRoiMo}</p>

      <div className={d.bai} style={{ fontSize: 21 }}>
        {h.dong.map((x, i) => {
          const hien = loi || mo.has(i);
          const nguoi = h.nguoi.find((v) => v.ma === x.ai);
          const nut = (kieu: 'cau' | 'cham', ten: string) => (
            <button type="button" className={c.icoBtn} data-on={(dang?.kieu === kieu && dang.i === i) || undefined} aria-label={`${ten} ${i + 1}`} title={ten} onClick={() => bam(kieu, i)}>
              {dang?.kieu === kieu && dang.i === i ? <Square size={13} fill="currentColor" /> : kieu === 'cham' ? <Snail size={17} /> : <Volume2 size={18} />}</button>
          );
          return (
            <div key={i} id={`loi-${i}`} className={d.dong} data-dang={dang?.i === i || undefined}>
              <div className={c.minh}>
                <div className={d.dauLoi}>
                  <b><ChuDoc goc={nguoi?.ten ?? x.ai} nn={nn} hienDoc={false} /></b>
                  {nut('cau', tx.ngheCau)}{nut('cham', tx.ngheCham)}
                </div>
                {hien ? (
                  <>
                    <ChuDoc goc={x.t} nn={nn} hienDoc={cachDoc} onTu={onTu} nhan={nhan} />
                    {dich || !loi ? <div className={d.viet}>{x.v}</div> : null}
                    <div className={d.nutDoan}><button type="button" className={`${c.chip} ${c.chipNho}`} onClick={() => phatTu('ca', i)}><PlayCircle size={14} /> {tx.ngheTuCau}</button></div>
                  </>
                ) : <button type="button" className={c.che} onClick={() => setMo(new Set(mo).add(i))}><EyeOff size={16} /> {tx.bamHienChu}</button>}
              </div>
            </div>
          );
        })}
      </div>

      <div className={c.playBar}><BaoThanhNghe />
        <button type="button" className={c.playSide} onClick={() => phatTu('ca', cho - 1)} disabled={cho <= 0} aria-label={tx.cauTruoc}><SkipBack size={20} /></button>
        <button type="button" className={c.playMain} onClick={() => (ca ? stopAudio() : phatTu('ca', cho >= n - 1 ? 0 : cho))} aria-label={ca ? tx.tamDung : tx.ngheCaBai}>
          {ca ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}</button>
        <button type="button" className={c.playSide} onClick={() => phatTu('ca', cho + 1)} disabled={cho >= n - 1} aria-label={tx.cauSau}><SkipForward size={20} /></button>
        <div className={c.playInfo}>
          <div className={c.playTitle}>{ca ? tx.dangNgheCau(cho + 1, n) : tx.ngheCaBai}</div>
          <div className={c.thanh}><i style={{ width: `${((cho + (ca ? 1 : 0)) / n) * 100}%` }} /></div>
        </div>
        <select className={`${c.select} ${d.chonToc}`} value={toc} aria-label={tx.tocDo} onChange={(e) => setRate(Number(e.target.value))}>
          {[...new Set([...TOC, toc])].sort((a, b) => a - b).map((v) => <option key={v} value={v}>{nt === 'vi' ? String(v).replace('.', ',') : v}×</option>)}
        </select>
      </div>
    </>
  );
}
