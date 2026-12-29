'use client';
/**
 * My Language — AI pronunciation trainer (Pro/Max).
 *
 * The learner reads `target` aloud → we record (useSpeech.startRecording) →
 * POST the clip to /my-language/ai/pronounce → Groq Whisper transcribes it and
 * an LLM scores the pronunciation. Shows a score ring + what the STT heard +
 * Vietnamese feedback + tips, with replay of both the sample and the recording.
 *
 * Audio is never persisted server-side. The Pro gate + non-Pro redirect live in
 * PronounceButton — this modal only opens for Pro users.
 */
import { noiCong } from '@/components/language/ao/noiCong';
import { baoDiem } from '@/components/cuongmini/gan/baoHoc';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Loader2, X, RotateCcw, AlertTriangle, Lightbulb, Play, BookmarkPlus, Check } from 'lucide-react';
import { toast } from 'sonner';
import { theoDoiThe } from '@/lib/banTieng';
import { languageApi, notebookApi, type PronunciationResult } from '@/lib/language-api';
import { SpeakerButton, ProgressRing } from '@/components/language/primitives';
import { useSpeech } from '@/hooks/useSpeech';
import type { VocabLang } from '@/lib/notesTts';
import { loiMayChu, useChu, useTieng } from '@/app/language/chu/chung';
import { CHU_TU_VUNG } from '@/app/language/chu/tuVung';

type Tx = (typeof CHU_TU_VUNG)['vi'];

function speakLang(code: string): VocabLang | undefined {
  const c = (code || '').toLowerCase();
  if (c === 'ja') return 'ja-JP';
  if (c === 'zh') return 'zh-CN';
  if (c === 'en') return 'en-US';
  return undefined;
}

const VERDICT = (tx: Tx): Record<PronunciationResult['verdict'], { label: string; ring: string; text: string }> => ({
  good: { label: tx.tot, ring: 'text-ao-dung', text: 'text-ao-dung' },
  ok: { label: tx.kha, ring: 'text-ao-phu', text: 'text-ao-phu' },
  poor: { label: tx.canLuyen, ring: 'text-ao-cam', text: 'text-ao-cam' },
});

export function PronunciationTrainer({
  target,
  reading,
  languageCode,
  title,
  onClose,
}: {
  target: string;
  reading?: string | null;
  languageCode: string;
  title: string;
  onClose: () => void;
}) {
  const tx = useChu(CHU_TU_VUNG);
  const nt = useTieng();
  const { startRecording, stopRecording, recording, recordSupported } = useSpeech();
  const [mounted, setMounted] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const autoStopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordedUrlRef = useRef<string | null>(null);

  useEffect(() => setMounted(true), []);

  const saveToNotebook = async (r: PronunciationResult) => {
    if (saved) return;
    const body = [
      tx.mdMucTieu(r.target, reading ? ` (${reading})` : ''),
      r.heard ? tx.mdNgheDuoc(r.heard) : '',
      tx.mdDiem(r.score, r.verdict),
      r.feedback ? `\n${r.feedback}` : '',
      r.tips.length ? tx.mdMeoDs(r.tips.map((t) => `- ${t}`).join('\n')) : '',
    ].filter(Boolean).join('\n\n');
    try {
      await notebookApi.save({ code: languageCode, title, kind: 'pronunciation', reading: reading ?? undefined, body });
      setSaved(true);
      toast.success(tx.daLuuSoTay);
    } catch (e: unknown) {
      toast.error(loiMayChu(e, nt, tx.loiLuu));
    }
  };

  // Escape to close.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Cleanup the recording object URL + auto-stop timer on unmount.
  useEffect(() => () => {
    if (autoStopTimer.current) clearTimeout(autoStopTimer.current);
    if (recordedUrlRef.current) URL.revokeObjectURL(recordedUrlRef.current);
  }, []);

  const forceLang = speakLang(languageCode);

  const toggleRecord = useCallback(() => {
    if (recording) { stopRecording(); return; }
    setError(null);
    setResult(null);
    if (recordedUrlRef.current) { URL.revokeObjectURL(recordedUrlRef.current); recordedUrlRef.current = null; setRecordedUrl(null); }
    void startRecording(async (blob) => {
      if (autoStopTimer.current) { clearTimeout(autoStopTimer.current); autoStopTimer.current = null; }
      if (!blob) { setError(tx.loiMicro); return; }
      const url = URL.createObjectURL(blob);
      recordedUrlRef.current = url;
      setRecordedUrl(url);
      setScoring(true);
      try {
        const r = await languageApi.pronounce({ audio: blob, languageCode, target, reading: reading ?? undefined });
        const kq = r.data.data ?? null; setResult(kq); if (kq) baoDiem(kq.score, 1, { cau: target });
      } catch (e: unknown) {
        const msg =
          loiMayChu(e, nt, tx.loiCham);
        setError(msg);
      } finally {
        setScoring(false);
      }
    });
    // Safety cap so a forgotten recording doesn't run forever / upload huge audio.
    autoStopTimer.current = setTimeout(() => stopRecording(), 12_000);
  }, [recording, startRecording, stopRecording, languageCode, target, reading, nt, tx]);

  const replay = useCallback(() => {
    if (!recordedUrl) return;
    const a = theoDoiThe(new Audio(recordedUrl));
    a.play().catch(() => {});
  }, [recordedUrl]);

  if (!mounted) return null;

  const v = result ? VERDICT(tx)[result.verdict] : null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        key="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        onClick={onClose}
      >
        <motion.div
          key="panel"
          initial={{ y: 24, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 24, opacity: 0, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={tx.luyenPhatAm}
          className="card flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl"
        >
          {/* Header */}
          <div className="flex items-center gap-2.5 border-b border-[var(--border-color)] px-4 py-3.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ao-nhan/15 text-ao-nhan">
              <Mic size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium uppercase tracking-wide text-ao-nhan">{tx.luyenPhatAm}</p>
              <p className="truncate font-heading text-base font-semibold text-text-primary">{title}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={tx.dong}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-text-muted transition hover:bg-[var(--bg-surface)] hover:text-text-primary"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            {/* Target to read + sample playback */}
            <div className="mb-4 flex items-center justify-center gap-2 rounded-xl bg-[var(--bg-surface)] p-4 ring-1 ring-[var(--border-color)]">
              <div className="min-w-0 text-center">
                <p className="break-words text-xl font-bold text-text-primary">{target}</p>
                {reading && <p className="mt-0.5 text-xs text-text-muted">{reading}</p>}
              </div>
              <SpeakerButton text={target} reading={reading} forceLang={forceLang} />
            </div>

            {!recordSupported ? (
              <div className="flex items-start gap-2 rounded-xl bg-ao-cam/10 p-3 text-ao-cam ring-1 ring-ao-cam/30">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                <p className="text-sm">{tx.khongHoTroGhi}</p>
              </div>
            ) : (
              <>
                {/* Mic control */}
                <div className="flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleRecord}
                    disabled={scoring}
                    className={`inline-flex h-16 w-16 items-center justify-center rounded-full ring-1 transition disabled:opacity-50 ${
                      recording
                        ? 'animate-pulse bg-ao-nhan/20 text-ao-nhan ring-ao-nhan/40'
                        : 'bg-ao-nhan/15 text-ao-nhan ring-ao-nhan/40 hover:bg-ao-nhan/25'
                    }`}
                    aria-label={recording ? tx.dungGhi : tx.batDauDoc}
                  >
                    {recording ? <Square size={26} /> : <Mic size={28} />}
                  </button>
                  <p className="text-xs text-text-muted">
                    {scoring ? tx.dangCham : recording ? tx.dangNgheDung : tx.bamMicDoc}
                  </p>
                </div>

                {scoring && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-sm text-text-muted">
                    <Loader2 size={18} className="animate-spin text-ao-nhan" /> {tx.dangPhanTich}</div>
                )}

                {error && !scoring && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl bg-ao-cam/10 p-3 text-ao-cam ring-1 ring-ao-cam/30">
                    <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                    <p className="text-sm">{error}</p>
                  </div>
                )}

                {result && !scoring && v && (
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-3 rounded-xl bg-[var(--bg-surface)] p-3 ring-1 ring-[var(--border-color)]">
                      <div className={v.ring}>
                        <ProgressRing value={result.score} size={60} label={`${result.score}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm font-semibold ${v.text}`}>{v.label}</p>
                        {result.heard && (
                          <p className="mt-0.5 break-words text-xs text-text-muted">{tx.mayNghe}{' '}<span className="text-text-secondary">{result.heard}</span>
                          </p>
                        )}
                        {recordedUrl && (
                          <button
                            type="button"
                            onClick={replay}
                            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-ao-nhan hover:underline"
                          >
                            <Play size={12} /> {tx.ngheLaiGhi}</button>
                        )}
                      </div>
                    </div>

                    {result.feedback && (
                      <p className="rounded-xl bg-ao-nhan/10 p-3 text-sm text-text-primary ring-1 ring-ao-nhan/25">{result.feedback}</p>
                    )}

                    {result.tips.length > 0 && (
                      <div className="flex items-start gap-2 rounded-xl bg-ao-phu/10 p-3 text-ao-phu ring-1 ring-ao-phu/30">
                        <Lightbulb size={18} className="mt-0.5 shrink-0" />
                        <ul className="min-w-0 list-disc space-y-1 pl-4 text-sm text-text-secondary">
                          {result.tips.map((t, i) => <li key={i}>{t}</li>)}
                        </ul>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={toggleRecord}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-text-secondary ring-1 ring-[var(--border-color)] transition hover:text-ao-nhan hover:ring-ao-nhan/40"
                      >
                        <RotateCcw size={15} /> {tx.thuLai}</button>
                      <button
                        type="button"
                        onClick={() => saveToNotebook(result)}
                        disabled={saved}
                        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium ring-1 transition disabled:opacity-70 ${saved ? 'bg-ao-dung/15 text-ao-dung ring-ao-dung/30' : 'bg-[var(--bg-surface)] text-text-secondary ring-[var(--border-color)] hover:text-ao-nhan hover:ring-ao-nhan/40'}`}
                      >
                        {saved ? <Check size={15} /> : <BookmarkPlus size={15} />} {saved ? tx.daLuu : tx.luuSoTay}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    noiCong(),
  );
}

/**
 * PronounceButton — Pro-gated trigger. Non-Pro users go to /pro; Pro users open
 * the trainer (managed by the parent via `onOpen`).
 */
export function PronounceButton({ isPro, onOpen, className = '' }: { isPro: boolean; onOpen: () => void; className?: string }) {
  const tx = useChu(CHU_TU_VUNG);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      title={tx.luyenPhatAm}
      /* Primary: filled. Speaking the word is the main thing to DO with a
         vocabulary card, so it must not look like a peer of the AI button. */
      className={`inline-flex items-center gap-1.5 rounded-full bg-ao-phu px-3.5 py-1.5 text-xs font-bold text-ao-tren shadow-sm transition hover:opacity-90 ${className}`}
    >
      <Mic size={14} />
      <span>{tx.luyenDoc}</span>
      {!isPro && (
        <span className="rounded-full bg-white/25 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide">
          Pro
        </span>
      )}
    </button>
  );
}
