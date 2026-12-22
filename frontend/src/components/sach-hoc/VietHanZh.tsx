'use client';
/**
 * Tập viết chữ Hán GIẢN THỂ cho khoá CH (05/10/2026). Khối `write` của khoá Nhật
 * vẽ từ KanjiVG (chỉ có chữ Nhật — thiếu 们, 谢, 吗…), nên khoá tiếng Trung dùng
 * hanzi-writer với dữ liệu tiếng Trung lấy qua backend (`HanziWriterBox`, lang 'zh').
 *
 * Mỗi chữ: xem chạy thứ tự nét → tô theo nét mờ → tự viết không nhìn (máy bắt
 * nét sai). Đếm số nét sai lần tự viết gần nhất để người học biết chữ nào cần luyện.
 */
import { useEffect, useRef, useState } from 'react';
import { Play, PenLine, Brain, RotateCcw } from 'lucide-react';
import { HanziWriterBox, type HanziWriterHandle, type WriterMode } from '@/components/language/hanzi/HanziWriterBox';
import type { Block } from './types';
import { ChuHan, useTrungMoi } from './vo/khoiTrung';
import s from './course.module.css';
import { useChu } from './chu/useChu';

function MotChu({ c }: { c: string }) {
  const cx = useChu();
  const ref = useRef<HanziWriterHandle>(null);
  const [mode, setMode] = useState<WriterMode>('animate');
  const [kq, setKq] = useState<number | null>(null);
  const [nets, setNets] = useState<number | null>(null);
  const [loi, setLoi] = useState('');
  const giay = useTrungMoi();
  const [tuChay, setTuChay] = useState(true);
  useEffect(() => { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setTuChay(false); }, []);
  const chon = (m: WriterMode) => {
    setKq(null);
    setMode(m);
    if (m === 'animate') setTimeout(() => ref.current?.animate(), 60);
    else setTimeout(() => ref.current?.startQuiz(), 60);
  };
  return (
    <div className={s.vhChu}>
      <div className={s.vhO}>
        <HanziWriterBox
          ref={ref}
          char={c}
          lang="zh"
          size={150}
          mode={mode}
          showOutline={mode !== 'quiz'}
          showGrid
          kieu={giay ? 'giay' : undefined}
          tuChay={!giay || tuChay}
          onReady={setNets}
          onError={setLoi}
          onQuizComplete={(r) => setKq(r.mistakes)}
        />
      </div>
      <div className={s.vhNut}>
        <button type="button" className={mode === 'animate' ? s.btn : s.btnGhost} onClick={() => chon('animate')}><Play size={14} /> {cx.xemNetNut}</button>
        <button type="button" className={mode === 'trace' ? s.btn : s.btnGhost} onClick={() => chon('trace')}><PenLine size={14} /> {cx.toTheo}</button>
        <button type="button" className={mode === 'quiz' ? s.btn : s.btnGhost} onClick={() => chon('quiz')}><Brain size={14} /> {cx.tuViet}</button>
        <button type="button" className={s.btnGhost} onClick={() => { ref.current?.reset(); setKq(null); }} aria-label={cx.lamLai}><RotateCcw size={14} /></button>
      </div>
      <div className={s.quizSub}>
        {loi ? cx.loiNet(c) : nets ? cx.soNet(nets) : ''}
        {kq != null && <> · {kq === 0 ? <b className={s.paGood}>{cx.dungHetNet}</b> : <b className={s.paWarn}>{cx.saiNet(kq)}</b>}</>}
      </div>
    </div>
  );
}

export default function VietHanZh({ b }: { b: Extract<Block, { t: 'write' }> }) {
  const cx = useChu();
  return (
    <div className={s.quiz}>
      <div className={s.quizTitle}>✍️ <ChuHan text={b.title} /></div>
      <div className={s.quizSub}><ChuHan text={b.note ?? cx.vietHanMo} /></div>
      <div className={s.vhLuoi}>{b.chars.map((c) => <MotChu key={c} c={c} />)}</div>
    </div>
  );
}
