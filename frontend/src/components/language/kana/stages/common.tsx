'use client';
/**
 * Shared building blocks for the 9 kana stages: the answer/next banner and
 * the choice-option button. Kept theme-token only (never `dark:`).
 */
import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Check, X, ArrowRight } from 'lucide-react';
import { useChu } from '@/app/language/chu/chung';
import { CHU_CHU_CAI } from '@/app/language/chu/chuCai';

export type OptionState = 'idle' | 'correct' | 'wrong' | 'muted';

const OPTION_CLS: Record<OptionState, string> = {
  idle: 'border-[var(--border-color)] bg-[var(--bg-surface)] text-text-primary hover:border-ao-nhan/50 hover:text-ao-nhan',
  correct: 'border-ao-dung/60 bg-ao-dung/15 text-ao-dung',
  wrong: 'border-ao-sai/60 bg-ao-sai/15 text-ao-sai',
  muted: 'border-[var(--border-color)] bg-[var(--bg-surface)] text-text-muted opacity-60',
};

export function OptionButton({
  children,
  state,
  onClick,
  disabled,
  className = '',
}: {
  children: React.ReactNode;
  state: OptionState;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-[3.25rem] items-center justify-center rounded-xl border px-4 py-3 text-lg font-semibold transition disabled:cursor-default ${OPTION_CLS[state]} ${className}`}
    >
      {children}
    </button>
  );
}

/**
 * Feedback banner shown after an answer is committed. Autofocuses its
 * "Tiếp theo" button so Enter advances without a global key listener.
 */
export function AnswerBar({
  status,
  solution,
  onNext,
  reduced,
}: {
  status: 'correct' | 'wrong';
  /** Correct answer to reveal (shown for wrong answers, optional otherwise). */
  solution?: string;
  onNext: () => void;
  reduced: boolean;
}) {
  const tx = useChu(CHU_CHU_CAI);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    btnRef.current?.focus();
  }, []);

  const correct = status === 'correct';
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 ${
        correct
          ? 'border-ao-dung/40 bg-ao-dung/10'
          : 'border-ao-sai/40 bg-ao-sai/10'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
            correct ? 'bg-ao-dung/20 text-ao-dung' : 'bg-ao-sai/20 text-ao-sai'
          }`}
        >
          {correct ? <Check size={18} /> : <X size={18} />}
        </span>
        <div className="leading-tight">
          <p className={`text-sm font-semibold ${correct ? 'text-ao-dung' : 'text-ao-sai'}`}>
            {correct ? tx.chinhXac : tx.chuaDung}
          </p>
          {!correct && solution && (
            <p className="text-sm text-text-secondary">{tx.dapAn}{' '}<span className="font-semibold text-text-primary">{solution}</span>
            </p>
          )}
        </div>
      </div>
      <button
        ref={btnRef}
        type="button"
        onClick={onNext}
        className="inline-flex items-center gap-1.5 rounded-xl bg-ao-nhan px-4 py-2 text-sm font-semibold text-ao-tren transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-ao-nhan/50"
      >{tx.tiepTheo}<ArrowRight size={16} />
      </button>
    </motion.div>
  );
}

/** Big kana / romaji prompt tile shared by the display-heavy stages. */
export function PromptTile({
  children,
  hint,
  big = true,
}: {
  children: React.ReactNode;
  hint?: string;
  big?: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-8 text-center">
      <div
        className={`font-heading font-bold leading-none text-text-primary ${
          big ? 'text-6xl sm:text-7xl' : 'text-3xl sm:text-4xl tracking-wide'
        }`}
      >
        {children}
      </div>
      {hint && <p className="mt-3 text-sm text-text-muted">{hint}</p>}
    </div>
  );
}
