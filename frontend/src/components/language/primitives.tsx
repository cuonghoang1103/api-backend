'use client';
/**
 * My Language — shared UI primitives reused across every section page.
 * Theme-aware (CSS vars, never `dark:`); ao-nhan accents; mobile-first.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GauCT } from '@/components/linh-vat';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Volume2, Loader2, ArrowLeft } from 'lucide-react';
import { speakVocabEntry, detectVocabLang, type VocabLang } from '@/lib/notesTts';
import { AoTieng } from './ao/AoTieng';
import { useAuthStore } from '@/store/authStore';
import type { LangLearnStatus } from '@/types/language';
import { useChu } from '@/app/language/chu/chung';
import { CHU_TU_VUNG } from '@/app/language/chu/tuVung';

type Tx = (typeof CHU_TU_VUNG)['vi'];

// ─── Auth helper ─────────────────────────────────────────────────
export function useLangUser() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return { user, isAuthenticated };
}

// ─── Reduced motion ──────────────────────────────────────────────
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

// ─── Speaker button (Web Speech TTS) ─────────────────────────────
export function SpeakerButton({
  text,
  reading,
  forceLang,
  audioUrl,
  rate,
  size = 18,
  className = '',
  label: nhan,
}: {
  text: string;
  reading?: string | null;
  forceLang?: VocabLang;
  audioUrl?: string | null;
  /** Speech rate override — full sentences read best around 0.85. */
  rate?: number;
  size?: number;
  className?: string;
  label?: string;
}) {
  const tx = useChu(CHU_TU_VUNG);
  const label = nhan ?? tx.phatAm;
  const [busy, setBusy] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const play = useCallback(
    async (e?: React.MouseEvent) => {
      e?.stopPropagation();
      e?.preventDefault();
      if (audioUrl) {
        try {
          if (!audioRef.current) audioRef.current = new Audio();
          audioRef.current.src = audioUrl.startsWith('http') || audioUrl.startsWith('blob:') ? audioUrl : audioUrl;
          await audioRef.current.play();
          return;
        } catch {
          /* fall through to TTS */
        }
      }
      setBusy(true);
      try {
        // Pace is decided by speakVocabEntry, which keys it off the language it
        // actually resolves. Deciding it here meant guessing from `forceLang`,
        // so a button without one read Japanese at the English pace.
        await speakVocabEntry({ term: text, reading: reading ?? undefined }, { forceLang, rate });
      } finally {
        setBusy(false);
      }
    },
    [audioUrl, text, reading, forceLang, rate],
  );

  return (
    <button
      type="button"
      onClick={play}
      aria-label={label}
      title={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-ao-nhan transition hover:bg-ao-nhan/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-ao-nhan/50 ${className}`}
    >
      {busy ? <Loader2 size={size} className="animate-spin" /> : <Volume2 size={size} />}
    </button>
  );
}

export { detectVocabLang };

// ─── Status pill ─────────────────────────────────────────────────
const STATUS_STYLE = (tx: Tx): Record<LangLearnStatus, { label: string; cls: string }> => ({
  NEW: { label: tx.ttMoi, cls: 'bg-[var(--bg-surface)] text-text-muted ring-1 ring-[var(--border-color)]' },
  LEARNING: { label: tx.ttDangHoc, cls: 'bg-ao-cam/15 text-ao-cam ring-1 ring-ao-cam/30' },
  REVIEWING: { label: tx.ttOnTap, cls: 'bg-ao-phu/15 text-ao-phu ring-1 ring-ao-phu/30' },
  MASTERED: { label: tx.ttThanhThao, cls: 'bg-ao-dung/15 text-ao-dung ring-1 ring-ao-dung/30' },
});
export function StatusPill({ status, onClick }: { status: LangLearnStatus; onClick?: () => void }) {
  const tx = useChu(CHU_TU_VUNG);
  const s = STATUS_STYLE(tx)[status] ?? STATUS_STYLE(tx).NEW;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${s.cls} ${onClick ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
    >
      {s.label}
    </button>
  );
}

// ─── Segmented control (List / Flashcards / Quiz etc.) ───────────
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  idBase = 'seg',
}: {
  options: { value: T; label: string; icon?: React.ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  idBase?: string;
}) {
  return (
    <div role="tablist" className="inline-flex rounded-full bg-[var(--bg-surface)] p-1 ring-1 ring-[var(--border-color)]">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className="relative rounded-full px-2.5 py-2.5 text-sm font-medium transition sm:px-3.5 sm:py-1.5"
          >
            {active && (
              <motion.span
                layoutId={`${idBase}-indicator`}
                className="absolute inset-0 rounded-full bg-ao-nhan/20 ring-1 ring-ao-nhan/40"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className={`relative z-10 inline-flex items-center gap-1.5 ${active ? 'text-ao-nhan' : 'text-text-muted'}`}>
              {o.icon}
              {o.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Chip (category / level filters) ─────────────────────────────
export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full px-3.5 py-2.5 text-sm font-medium transition sm:py-1.5 ${
        active
          ? 'bg-ao-nhan/20 text-ao-nhan ring-1 ring-ao-nhan/40'
          : 'bg-[var(--bg-surface)] text-text-secondary ring-1 ring-[var(--border-color)] hover:text-text-primary'
      }`}
    >
      {children}
    </button>
  );
}

// ─── Back button ─────────────────────────────────────────────────
/** Go back one step. Falls back to the language home when there is no history
 *  to pop — a page opened from a shared link or a fresh tab has none, and
 *  router.back() there either leaves the site or does nothing at all. */
export function BackButton({ code, className = '' }: { code?: string; className?: string }) {
  const tx = useChu(CHU_TU_VUNG);
  const router = useRouter();
  const [canGoBack, setCanGoBack] = useState(false);
  useEffect(() => {
    setCanGoBack(typeof window !== 'undefined' && window.history.length > 1);
  }, []);

  const go = useCallback(() => {
    if (canGoBack) router.back();
    else router.push(code ? `/language/${code}` : '/language');
  }, [canGoBack, router, code]);

  return (
    <button
      type="button"
      onClick={go}
      aria-label={tx.quayLai}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-text-muted transition hover:bg-[var(--bg-surface)] hover:text-ao-nhan active:scale-95 ${className}`}
    >
      <ArrowLeft size={20} />
    </button>
  );
}

// ─── Section shell (header + breadcrumb) ─────────────────────────
export function SectionShell({
  code,
  title,
  icon,
  section,
  right,
  children,
}: {
  code: string;
  title: string;
  icon?: React.ReactNode;
  section?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  void section; // tên mục nay chính là tiêu đề; đường về khoá và ngôn ngữ khác nằm trên thanh của áo
  return (
    <AoTieng code={code}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-3 text-[26px] leading-tight text-text-primary sm:text-[34px]">
          <BackButton code={code} className="-ml-2" />
          {icon && <span className="inline-flex shrink-0 text-ao-nhan">{icon}</span>}
          {title}
        </h1>
        {right}
      </div>
      {children}
    </AoTieng>
  );
}

// ─── Empty state ─────────────────────────────────────────────────
/**
 * Nothing here yet.
 *
 * Gấu Lười is the mascot for empty: the art is a panda asleep under a pile of
 * Zzz, which is what an empty screen actually is. `emoji` still wins when a
 * caller passes one — some screens are empty for a reason a sleeping bear does
 * not describe.
 */
export function EmptyState({
  emoji,
  title,
  hint,
  action,
}: {
  emoji?: string;
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-color)] py-14 text-center">
      {emoji ? (
        <div className="mb-3 text-5xl">{emoji}</div>
      ) : (
        <GauCT bieuCam="vui" dang="docSach" kichThuoc={132} nhan="" className="mb-2" />
      )}
      <p className="font-round font-bold text-text-secondary">{title}</p>
      {hint && <p className="mt-1 max-w-sm px-4 text-sm text-text-muted">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ─── Loading grid ────────────────────────────────────────────────
export function CardsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-shimmer h-28 rounded-2xl bg-[var(--bg-surface)]" />
      ))}
    </div>
  );
}

// ─── Progress ring (SVG) ─────────────────────────────────────────
export function ProgressRing({ value, size = 56, stroke = 6, label }: { value: number; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  const dash = (pct / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border-color)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#lang-ring)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
        />
        <defs>
          <linearGradient id="lang-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--lh-accent, #6366f1)" />
            <stop offset="100%" stopColor="var(--lh-accent, #22d3ee)" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute text-[11px] font-bold text-text-primary">{label ?? `${Math.round(pct)}%`}</span>
    </div>
  );
}
