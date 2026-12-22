'use client';

/**
 * Phần luyện của bàn đĩa, mở ngay trong trang bài: Nghe cả bài · Điền lời · Nhại theo. Câu lấy từ dữ liệu của ngày
 * (cauLuyen.ts), giọng là giọng web đang có, câu sai vào Sổ lỗi, phần đọc dùng máy chấm phát âm sẵn có.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { phanDaPhat, play, stopAudio, type Voice } from '@/components/sach-hoc/audio';
import { CauPhatAm } from '@/components/sach-hoc/PhatAm';
import { keu, useIm } from '@/lib/amThanhHoc';
import type { KhungLuyenProps } from '@/components/sach-hoc/vo/kieu';
import { loiGhi } from '../chung/api';
import { cachLuyen, cauNhai, chonLuot, dungCau, manhDangDoc } from './cauLuyen';
import k from '@/components/sach-hoc/vo/khoi.module.css';
import s from './luyen.module.css';

type TraLoi = Record<number, string>;

export default function LuyenDia({ ma, course, day, lessons, loggedIn, onDoi, onVe, tiep: phanSau }: KhungLuyenProps) {
  const cach = useMemo(() => cachLuyen(lessons), [lessons]);
  const tatCa = useMemo(() => dungCau(lessons), [lessons]);
  const nhai = useMemo(() => cauNhai(lessons), [lessons]);
  const [luot, setLuot] = useState(0);
  const cau = useMemo(() => chonLuot(tatCa, luot), [tatCa, luot]);
  const [dong, setDong] = useState(0);
  const [tra, setTra] = useState<TraLoi>({});
  const [sai, setSai] = useState<number[]>([]);
  const [rung, setRung] = useState(0);
  const [het, setHet] = useState(false);
  const [phat, setPhat] = useState<number | null>(null);
  const [den, setDen] = useState(-1);
  const [giong, setGiong] = useState<Voice>('uk-nu');
  const [the, setThe] = useState<{ t: string; ipa: string; vi: string } | null>(null);
  const [keo, setKeo] = useState<{ t: string; x: number; y: number } | null>(null);
  const oRef = useRef<HTMLSpanElement>(null);
  const keoRef = useRef<{ t: string; x: number; y: number; xa: number } | null>(null);
  const vuaKeo = useRef(0);

  const lamLai = useCallback(() => { stopAudio(); setDong(0); setTra({}); setSai([]); setHet(false); setThe(null); setKeo(null); }, []);
  useEffect(() => { lamLai(); }, [ma, luot, lamLai]);
  useEffect(() => () => stopAudio(), []);

  /* Tô chữ theo tiếng: đọc vị trí phát thật của tệp, chia theo độ dài từng từ. */
  useEffect(() => {
    if (phat === null) { setDen(-1); return; }
    let r = 0;
    const vong = () => { const f = phanDaPhat(); if (f !== null) setDen(manhDangDoc(cau[phat].tu, f)); r = requestAnimationFrame(vong); };
    r = requestAnimationFrame(vong);
    return () => cancelAnimationFrame(r);
  }, [phat, cau]);

  const nghe = (i: number, caBai = false) => {
    const ds = caBai ? cau.slice(i) : [cau[i]];
    void play(ds.map((c) => ({ text: c.cau, voice: giong })), () => setPhat(null), { onClip: (k) => { setPhat(i + k); if (caBai) setDong(i + k); }, gapMs: 600 });
  };

  const L = cau[dong];
  const dung = !!L && tra[dong] === L.dung;
  const traLoi = (t: string) => {
    if (!L || dung) return;
    setTra({ ...tra, [dong]: t }); setKeo(null);
    if (t === L.dung) { nghe(dong); return; }
    keu('diaXuoc');
    setRung((n) => n + 1);
    if (sai.includes(dong)) return;
    setSai([...sai, dong]);
    if (loggedIn) {
      loiGhi([{ nguon: `dia:${course.stage}:${day.n}:${L.tuGoc}`, kyNang: 'tuvung', dang: 'Điền lời', cauHoi: `${L.tu.map((w, k) => (k === L.o ? `____${L.dau}` : k > L.o && k < L.o + L.dai ? '' : w)).filter(Boolean).join(' ')} (${L.nghia})`, daChon: t, dapAn: L.dung, giaiThich: `${L.tuGoc} ${L.ipa}: ${L.tuVi}` }]).catch(() => { /* mất mạng: chỉ thiếu dòng trong Sổ lỗi */ });
    }
  };
  const im = useIm();
  const tiep = () => { stopAudio(); setThe(null); if (dong >= cau.length - 1) { setHet(true); keu('mayBam'); } else { setDong(dong + 1); keu('cassette'); } };

  const xemTu = (manh: string) => {
    const t = manh.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
    if (!t) return;
    const ix = course.vocabIndex;
    const v = [t, t.replace(/'s$/, ''), t.replace(/s$/, ''), t.replace(/es$/, ''), t.replace(/d$/, ''), t.replace(/ed$/, ''), t.replace(/ing$/, '')].map((x) => ix.get(x)).find(Boolean);
    setThe({ t, ipa: v?.ipa ?? '', vi: v?.vi ?? 'Từ này chưa có trong danh sách từ của khoá. Bôi đen rồi hỏi CuongMini nhé.' });
    void play({ text: t, voice: giong });
  };

  const xuong = (t: string) => (e: PointerEvent<HTMLButtonElement>) => { keoRef.current = { t, x: e.clientX, y: e.clientY, xa: 0 }; e.currentTarget.setPointerCapture(e.pointerId); };
  const di = (e: PointerEvent) => {
    const q = keoRef.current; if (!q) return;
    const x = e.clientX - q.x, y = e.clientY - q.y;
    q.xa = Math.max(q.xa, Math.hypot(x, y));
    if (q.xa > 6) setKeo({ t: q.t, x, y });
  };
  const tha = (e: PointerEvent) => {
    const q = keoRef.current; keoRef.current = null;
    if (!q || q.xa <= 6) return;
    vuaKeo.current = Date.now(); setKeo(null);
    const o = oRef.current?.getBoundingClientRect();
    if (o && Math.abs(e.clientX - (o.left + o.width / 2)) < o.width / 2 + 60 && Math.abs(e.clientY - (o.top + o.height / 2)) < 70) traLoi(q.t);
  };

  const dangPhat = phat !== null;
  const loi = ma === 'nghe'
    ? 'Chạm vào một từ để xem phiên âm và nghĩa.'
    : het ? (sai.length ? `Đúng ngay ${cau.length - sai.length} trên ${cau.length} câu.${loggedIn ? ` Câu ${sai.map((i) => i + 1).join(', ')} đã vào sổ lỗi, mai làm lại.` : ' Đăng nhập thì câu sai được lưu vào sổ lỗi.'}` : `Đúng ngay cả ${cau.length} câu!`)
      : dung ? `Đúng rồi. ${L.tuGoc}: ${L.tuVi}`
        : tra[dong] ? `Chưa đúng: “${tra[dong]}”. Nghe lại câu và thử dải chữ khác nhé.` : 'Bấm Nghe câu, rồi kéo hoặc chạm dải chữ bạn nghe được vào chỗ trống.';

  return (
    <section className={s.khung} aria-label={`Luyện: ${cach.find((c) => c.ma === ma)?.ten ?? ''}`}>
      <div className={s.che} role="group" aria-label="Cách luyện">
        {cach.map((c) => <button key={c.ma} type="button" aria-pressed={c.ma === ma} onClick={() => onDoi(c.ma)}>{c.ten}</button>)}
      </div>
      <div className={s.to} data-rung={rung % 2 ? 'a' : rung ? 'b' : undefined}>
        <header>
          <h2>Luyện {course.dayName(day.n).toLowerCase()}</h2>
          {ma !== 'nhai' && (
            <div role="group" aria-label="Giọng đọc">
              {([['uk-nu', 'Anh-Anh'], ['us-nu', 'Anh-Mỹ']] as [Voice, string][]).map(([g, t]) => <button key={g} type="button" aria-pressed={giong === g} onClick={() => { stopAudio(); setGiong(g); }}>{t}</button>)}
            </div>
          )}
        </header>

        {ma === 'nhai' ? (
          <div className={`${s.nhai} ${k.khoi}`}>
            <p>Bấm “Nghe mẫu”, rồi “Đọc &amp; chấm” và đọc to đúng câu đó. Máy tô từng từ, từng âm. Trình duyệt sẽ hỏi quyền dùng micro.</p>
            {nhai.map((x) => <CauPhatAm key={x.text} text={x.text} ro={x.ipa} vi={x.vi} />)}
          </div>
        ) : (
          <>
            <ol className={s.loi}>
              {cau.map((c, i) => {
                const nay = i === dong && !het;
                const ro = ma === 'nghe' || tra[i] === c.dung || het;
                return (
                  <li key={c.cau} data-nay={nay || undefined}>
                    <div lang="en">
                      {c.tu.map((w, k) => {
                        if (!ro && k >= c.o && k < c.o + c.dai) return k === c.o ? <span key={k} ref={nay ? oRef : undefined} className={s.trong} role="img" aria-label="chỗ trống">{'\u00a0'}</span> : null;
                        const dan = ma === 'dien' && k >= c.o && k < c.o + c.dai;
                        if (ma === 'dien' && !nay) return <span key={k} className={dan ? s.dan : s.tu}>{w}</span>; // câu chưa tới hoặc đã qua: không thêm điểm dừng bàn phím
                        return <button key={k} type="button" className={dan ? s.dan : s.tu} data-to={phat === i && k <= den ? '' : undefined} onClick={() => xemTu(w)}>{w}</button>;
                      })}
                    </div>
                    {(ma === 'nghe' || ro) && <p>{c.nghia}</p>}
                  </li>
                );
              })}
            </ol>
            {the && <p className={s.the}><b lang="en">{the.t}</b> {the.ipa && <span data-ipa>{the.ipa}</span>} {the.vi}</p>}
            <p className={s.nhac} aria-live="polite" data-sai={(ma === 'dien' && !!tra[dong] && !dung && !het) || undefined}>{loi}</p>
          </>
        )}
      </div>

      <div className={s.dai} {...im}>
        {ma === 'dien' && !het && !dung && L?.chon.map((t, i) => {
          const cam = keo?.t === t ? keo : null;
          return (
            <button
              key={t} type="button" lang="en" className={s.nhan} data-mo={tra[dong] === t || undefined}
              style={{ transform: cam ? `translate(${cam.x}px, ${cam.y}px) scale(1.05)` : `rotate(${[-2, 1.5, -1][i]}deg)`, transition: cam ? 'none' : undefined }}
              onPointerDown={xuong(t)} onPointerMove={di} onPointerUp={tha} onPointerCancel={() => { keoRef.current = null; setKeo(null); }}
              onClick={() => { if (Date.now() - vuaKeo.current > 300) traLoi(t); }}
            >{t}</button>
          );
        })}
        {ma === 'dien' && !het && <button type="button" className={`${s.nhan} ${tra[dong] || dangPhat ? '' : s.do}`} onClick={() => { keu('cassette', { truocGiong: true }); if (dangPhat) stopAudio(); else nghe(dong); }}>{dangPhat ? 'Dừng' : dung ? 'Nghe lại' : 'Nghe câu'}</button>}
        {ma === 'dien' && !het && dung && <button type="button" className={`${s.nhan} ${s.do}`} onClick={tiep}>{dong >= cau.length - 1 ? 'Xem kết quả' : 'Câu tiếp'}</button>}
        {ma === 'nghe' && <button type="button" className={`${s.nhan} ${s.do}`} onClick={() => { keu('cassette', { truocGiong: true }); if (dangPhat) stopAudio(); else nghe(0, true); }}>{dangPhat ? 'Dừng' : 'Nghe cả 6 câu'}</button>}
        {ma !== 'nhai' && (het || ma === 'nghe') && tatCa.length > cau.length && <button type="button" className={s.nhan} onClick={() => setLuot(luot + 1)}>Đổi 6 câu khác</button>}
        {het && <button type="button" className={s.nhan} onClick={lamLai}>Làm lại</button>}
        <button type="button" className={`${s.nhan} ${het && !phanSau ? s.do : ''}`} onClick={onVe}>Về bài học</button>
        {phanSau && (het || ma !== 'dien') && <button type="button" className={`${s.nhan} ${het ? s.do : ''}`} onClick={phanSau.mo}>{phanSau.ten}</button>}
      </div>
    </section>
  );
}
