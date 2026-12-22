'use client';
/**
 * Han character writer — animate, trace, or quiz one character.
 *
 * hanzi-writer fetches each character's geometry itself. Its default loader
 * points at a public CDN, which our CSP refuses outright, so `charDataLoader`
 * is overridden to our own backend. Japanese and Chinese are different datasets
 * (気 vs 氣) and `lang` picks which.
 *
 * The library is loaded with a dynamic import inside an effect: it touches the
 * DOM on construction and would break SSR.
 */
import { useCallback, useEffect, useImperativeHandle, useRef, useState, forwardRef } from 'react';
import type { CharacterJson } from 'hanzi-writer';
import { api } from '@/lib/api';
import { useChu, useMoiNhat } from '@/app/language/chu/chung';
import { CHU_CHU_CAI } from '@/app/language/chu/chuCai';

export type WriterMode = 'animate' | 'trace' | 'quiz';

export interface HanziWriterHandle {
  animate: () => void;
  startQuiz: () => void;
  reset: () => void;
}

interface Props {
  char: string;
  lang?: 'ja' | 'zh';
  size?: number;
  mode: WriterMode;
  /** Show the character faintly underneath — the difference between tracing and
   *  writing from memory, which is the whole point of the last stage. */
  showOutline?: boolean;
  showGrid?: boolean;
  onQuizComplete?: (r: { mistakes: number }) => void;
  onStrokeWrong?: (strokeNum: number) => void;
  /** Nét vừa viết ĐÚNG (số nét đã đúng = strokeNum + 1). */
  onStrokeRight?: (strokeNum: number) => void;
  onReady?: (strokeCount: number) => void;
  onError?: (msg: string) => void;
  /** Nguồn nét riêng (vd luyện viết HSK: `/ctlanguage/zh-net/chu/:chu`). Vắng ⇒ `/my-language/hanzi-stroke`. */
  loadData?: (c: string) => Promise<CharacterJson>;
  /** Kiểu giấy tập viết (vỏ bài mới của tiếng Trung): mực đen, ô mễ son, không bo góc. Vắng ⇒ màu cũ. */
  kieu?: 'giay';
  /** false ⇒ mở ra thấy chữ đứng yên, bấm mới chạy nét (người dùng tắt chuyển động). */
  tuChay?: boolean;
}

/** Màu nét theo áo của trang đang đứng (biến --a-* ở components/language/ao). hanzi-writer chỉ hiểu "rgb(r,g,b)" nên phải đọc ra số. */
function mauTheoAo(o: HTMLElement) {
  const v = getComputedStyle(o), doc = (ten: string, lui: string) => `rgb(${(v.getPropertyValue(ten).trim() || lui).split(/\s+/).join(',')})`;
  return { strokeColor: doc('--a-nhan', '156 32 24'), radicalColor: doc('--a-phu', '32 80 104'), outlineColor: 'rgba(148,120,90,0.32)', drawingColor: doc('--a-dung', '34 92 52'), highlightColor: doc('--a-cam', '201 138 20') };
}
/** Bộ thủ vẫn khác màu phần còn lại: đó là móc để nhớ chữ. */
const MAU_GIAY = { strokeColor: '#1a0f0c', radicalColor: '#a01c10', outlineColor: 'rgba(60,30,20,0.2)', drawingColor: '#1a0f0c', highlightColor: '#c2392a' };

// Data is immutable per character, so a character fetched once should never be
// fetched again — even across remounts of this component.
const dataCache = new Map<string, CharacterJson>();

/** Fetch one character's geometry from OUR backend. The library's default
 *  loader points at a CDN the CSP would refuse. */
async function loadChar(c: string, lang: 'ja' | 'zh', thieu?: (c: string) => void): Promise<CharacterJson> {
  const key = `${lang}:${c}`;
  const hit = dataCache.get(key);
  if (hit) return hit;
  try {
    const r = await api.get(`/my-language/hanzi-stroke/${encodeURIComponent(c)}`, { params: { lang } });
    const data = r.data as CharacterJson;
    dataCache.set(key, data);
    return data;
  } catch (e) {
    thieu?.(c);
    throw e;
  }
}

export const HanziWriterBox = forwardRef<HanziWriterHandle, Props>(function HanziWriterBox(
  { char, lang = 'ja', size = 260, mode, showOutline = true, showGrid = true, onQuizComplete, onStrokeWrong, onStrokeRight, onReady, onError, loadData, kieu, tuChay = true },
  ref,
) {
  const tx = useChu(CHU_CHU_CAI);
  const txMoi = useMoiNhat(tx);
  const holder = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const writer = useRef<any>(null);
  const [loading, setLoading] = useState(true);

  // Keep callbacks in refs: the writer is built once per char, and rebuilding it
  // whenever a parent re-renders would restart the animation mid-stroke.
  const cbs = useRef({ onQuizComplete, onStrokeWrong, onStrokeRight, onReady, onError, loadData });
  cbs.current = { onQuizComplete, onStrokeWrong, onStrokeRight, onReady, onError, loadData };

  useEffect(() => {
    let alive = true;
    let created: unknown = null;
    setLoading(true);
    const nap = (c: string, onErr?: (m: string) => void) =>
      cbs.current.loadData ? cbs.current.loadData(c) : loadChar(c, lang, onErr && ((ch) => onErr(txMoi.current.chuaCoNet(ch))));

    (async () => {
      try {
        const mod = await import('hanzi-writer');
        const HanziWriter = mod.default;
        if (!alive || !holder.current) return;
        holder.current.innerHTML = '';

        const w = HanziWriter.create(holder.current, char, {
          width: size,
          height: size,
          padding: 8,
          showOutline,
          showCharacter: false,
          strokeAnimationSpeed: 1,
          delayBetweenStrokes: 180,
          // The radical keeps its own colour — it is the memory hook.
          ...(kieu === 'giay' ? MAU_GIAY : mauTheoAo(holder.current)),
          drawingWidth: 22,
          // Beginners' strokes are rough; the library's default is unforgiving
          // enough that a correct stroke often reads as wrong.
          leniency: 1.35,
          charDataLoader: (c: string) => nap(c, cbs.current.onError),
        });
        if (!alive) return;
        created = w;
        writer.current = w;

        // strokeCount only exists once the data has actually landed.
        try {
          const data = await nap(char);
          if (alive && data) cbs.current.onReady?.(data.strokes.length);
        } catch {
          /* the writer itself still works; only the stroke count is unknown */
        }

        if (alive) setLoading(false);
      } catch {
        if (alive) { setLoading(false); cbs.current.onError?.(txMoi.current.loiBoVe); }
      }
    })();

    return () => {
      alive = false;
      // The writer keeps SVG nodes and timers; dropping the ref alone leaks them.
      try { (created as { cancelQuiz?: () => void } | null)?.cancelQuiz?.(); } catch { /* not quizzing */ }
      writer.current = null;
    };
  }, [char, lang, size, showOutline, kieu, txMoi]);

  const animate = useCallback(() => {
    writer.current?.animateCharacter?.();
  }, []);

  const startQuiz = useCallback(() => {
    const w = writer.current;
    if (!w) return;
    let mistakes = 0;
    try { w.cancelQuiz(); } catch { /* not quizzing yet */ }
    w.quiz({
      // Only nudge after the learner has genuinely tried — hinting on the first
      // slip turns writing from memory back into tracing.
      showHintAfterMisses: 3,
      onMistake: (s: { strokeNum: number }) => {
        mistakes++;
        cbs.current.onStrokeWrong?.(s.strokeNum);
      },
      onCorrectStroke: (s: { strokeNum: number }) => {
        cbs.current.onStrokeRight?.(s.strokeNum);
      },
      onComplete: (r: { totalMistakes: number }) => {
        cbs.current.onQuizComplete?.({ mistakes: r?.totalMistakes ?? mistakes });
      },
    });
  }, []);

  const reset = useCallback(() => {
    const w = writer.current;
    if (!w) return;
    try { w.cancelQuiz(); } catch { /* not quizzing */ }
    w.hideCharacter();
  }, []);

  useImperativeHandle(ref, () => ({ animate, startQuiz, reset }), [animate, startQuiz, reset]);

  // Kick off whatever the mode implies, once the writer exists.
  useEffect(() => {
    if (loading) return;
    if (mode === 'animate') { if (tuChay) animate(); else writer.current?.showCharacter?.({ duration: 0 }); }
    if (mode === 'quiz' || mode === 'trace') startQuiz();
  }, [loading, mode, animate, startQuiz, tuChay]);

  return (
    <div
      className={kieu === 'giay' ? 'relative mx-auto' : 'relative mx-auto rounded-2xl bg-[var(--bg-surface)] ring-1 ring-[var(--border-color)]'}
      style={{ width: size, height: size }}
    >
      {showGrid && kieu === 'giay' && (
        <svg className="pointer-events-none absolute inset-0" viewBox="0 0 100 100" width={size} height={size} aria-hidden>
          <path d="M1 1H99V99H1Z" fill="none" stroke="#b5251a" strokeWidth="1.2" />
          <path d="M1 50H99M50 1V99M1 1L99 99M99 1L1 99" stroke="#b5251a" strokeWidth="0.5" strokeDasharray="2.4 2.2" opacity="0.5" />
        </svg>
      )}
      {showGrid && kieu !== 'giay' && (
        // The 米 guide every Japanese practice sheet has — proportion is most of
        // what makes handwriting look right.
        <svg className="pointer-events-none absolute inset-0" width={size} height={size} aria-hidden>
          <rect x="0.5" y="0.5" width={size - 1} height={size - 1} fill="none" stroke="rgba(148,163,184,0.22)" />
          <line x1={size / 2} y1="0" x2={size / 2} y2={size} stroke="rgba(148,163,184,0.18)" strokeDasharray="5 5" />
          <line x1="0" y1={size / 2} x2={size} y2={size / 2} stroke="rgba(148,163,184,0.18)" strokeDasharray="5 5" />
          <line x1="0" y1="0" x2={size} y2={size} stroke="rgba(148,163,184,0.1)" strokeDasharray="4 6" />
          <line x1={size} y1="0" x2="0" y2={size} stroke="rgba(148,163,184,0.1)" strokeDasharray="4 6" />
        </svg>
      )}
      {/* touch-none stops the page scrolling under a finger mid-stroke */}
      <div ref={holder} className="absolute inset-0 touch-none" />
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-ao-nhan border-t-transparent" />
        </div>
      )}
    </div>
  );
});
