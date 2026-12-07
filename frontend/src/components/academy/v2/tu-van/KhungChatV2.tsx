'use client';

import type { RefObject } from 'react';
import Link from 'next/link';
import { Loader2, Send } from 'lucide-react';
import Markdown from '@/components/markdown/Markdown';
import { cn } from '@/lib/utils';
import type { BoChuTuVanV2, ChatMsgV2, QGroupV2 } from './chuTuVanV2';
import s from './tuVanV2.module.css';

export interface KhungChatV2Props {
  questions: QGroupV2[];
  messages: ChatMsgV2[];
  input: string;
  setInput: (v: string) => void;
  busy: boolean;
  ask: (question: string) => Promise<void>;
  scrollRef: RefObject<HTMLDivElement>;
  isAuthenticated: boolean;
  t: BoChuTuVanV2;
}

export function KhungChatV2({
  questions,
  messages,
  input,
  setInput,
  busy,
  ask,
  scrollRef,
  isAuthenticated,
  t,
}: KhungChatV2Props) {
  return (
    <div className="flex max-h-[calc(100vh-7rem)] flex-col rounded-ct-lg border border-ct-border bg-ct-surface">
      <div className="border-b border-ct-border px-4 py-3">
        <h2 className="text-ct-sm font-semibold text-ct-text">{t.tenCoVan}</h2>
        <p className="mt-0.5 text-ct-xs text-ct-text-3">{t.phuCoVan}</p>
      </div>

      <div
        ref={scrollRef}
        aria-live="polite"
        className="min-h-[280px] flex-1 space-y-3 overflow-y-auto overscroll-contain p-4"
      >
        {messages.length === 0 && (
          <div className="space-y-4">
            <p className="text-ct-sm text-ct-text-2">{t.loiChao}</p>
            {questions.map((g) => (
              <div key={g.group}>
                <p className="mb-1.5 text-ct-caption uppercase tracking-[0.06em] text-ct-text-3">
                  {g.group}
                </p>
                <div className="space-y-1.5">
                  {g.questions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void ask(q)}
                      disabled={busy}
                      className="ct-anim ct-focus min-h-10 w-full rounded-ct-md border border-ct-border px-3 py-2 text-left text-ct-sm text-ct-text-2 transition-colors duration-[120ms] hover:border-ct-border-strong hover:text-ct-text focus:outline-none disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {messages.map((m, i) =>
          m.role === 'user' ? (
            <div
              key={i}
              className="ml-8 whitespace-pre-wrap break-words rounded-ct-lg bg-ct-accent-soft px-3.5 py-2.5 text-ct-sm text-ct-text"
            >
              {m.content}
            </div>
          ) : (
            <div
              key={i}
              className={cn(
                s.mdCoVan,
                'mr-1 rounded-ct-lg border border-ct-border bg-ct-surface-2 px-3.5 py-2.5 text-ct-sm text-ct-text-2',
              )}
            >
              <Markdown mdx={m.content} />
            </div>
          ),
        )}

        {busy && (
          <div className="mr-2 inline-flex items-center gap-2 text-ct-sm text-ct-text-3">
            <Loader2 size={16} aria-hidden="true" className="shrink-0 motion-safe:animate-spin" />
            <span>{t.dangSuyNghi}</span>
          </div>
        )}
      </div>

      <div className="border-t border-ct-border p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(input);
          }}
          className="flex items-end gap-2"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void ask(input);
              }
            }}
            rows={1}
            aria-label={t.oNhapNhan}
            placeholder={t.oNhapGoiY}
            className="ct-anim max-h-32 min-h-10 flex-1 resize-none rounded-ct-sm border border-ct-border bg-ct-surface px-3 py-2.5 text-ct-sm text-ct-text transition-colors duration-[120ms] placeholder:text-ct-text-3 hover:border-ct-border-strong focus:border-ct-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
          />
          <button
            type="submit"
            aria-label={t.gui}
            disabled={busy || !input.trim()}
            className="ct-anim ct-focus inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-ct-md bg-ct-accent text-ct-on-accent transition-colors duration-[120ms] hover:bg-ct-accent-hover focus:outline-none disabled:pointer-events-none disabled:opacity-50"
          >
            <Send size={16} aria-hidden="true" />
          </button>
        </form>

        {!isAuthenticated && (
          <p className="mt-2 text-ct-xs text-ct-text-3">
            <Link
              href="/login?redirect=/academy/tu-van-nganh"
              className="ct-focus rounded-ct-xs font-medium text-ct-accent-text underline-offset-4 hover:underline focus:outline-none max-sm:-my-2.5 max-sm:inline-flex max-sm:min-h-10 max-sm:items-center"
            >
              {t.dangNhapLienKet}
            </Link>{' '}
            {t.deHoiCuongMini}
          </p>
        )}
      </div>
    </div>
  );
}
