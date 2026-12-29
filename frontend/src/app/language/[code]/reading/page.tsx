'use client';
/**
 * My Language — Đọc (Reading) section page.
 * List of articles → detail view.
 *  • IMAGE_LIST: vertical image reader + tap image → lightbox gallery.
 *  • TEXT: typography reading view (HTML), A-/A+ font controls,
 *    optional Vietnamese translation, and a tap-a-word dictionary
 *    (tokenizes the article, underlines dictionary words, tap → sheet).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { baoHoc } from '@/components/cuongmini/gan/baoHoc';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Newspaper,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  X,
  ZoomIn,
  AArrowUp,
  AArrowDown,
  Type,
  CheckCircle2,
  XCircle,
  Eye,
  HelpCircle,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { fetchAllPages, languageApi, type AiGradeResult } from '@/lib/language-api';
import { getImageUrl } from '@/lib/utils';
import type { ReadingArticle, DictionaryEntry, ReadingQuestion } from '@/types/language';
import { Chip,
  SectionShell,
  SpeakerButton,
  EmptyState,
  CardsSkeleton,
  ProgressRing,
  usePrefersReducedMotion,
} from '@/components/language/primitives';
import { usePro } from '@/hooks/usePro';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import { loiMayChu, useChu, useTieng } from '@/app/language/chu/chung';
import { GhiChuTiengViet } from '@/app/language/chu/GhiChuTiengViet';
import { CHU_NGHE_DOC } from '@/app/language/chu/ngheDoc';

type Tx = (typeof CHU_NGHE_DOC)['vi'];

// ─── HTML → plain-text paragraphs (client-only) ───────────────────
function htmlToParagraphs(html: string): string[] {
  if (typeof window === 'undefined') return [html];
  const normalized = html
    .replace(/<\s*br\s*\/?\s*>/gi, '\n')
    .replace(/<\/\s*(p|div|h[1-6]|li|tr)\s*>/gi, '\n');
  const el = document.createElement('div');
  el.innerHTML = normalized;
  const text = el.textContent ?? '';
  return text
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// ─── Tokenizer: keep letters/numbers as "word" tokens, rest as "sep" ─
interface Token {
  kind: 'word' | 'sep';
  value: string;
  key: string;
}
const WORD_RE = /[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu;
function tokenize(text: string, keyPrefix: string): Token[] {
  const out: Token[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  WORD_RE.lastIndex = 0;
  let i = 0;
  while ((m = WORD_RE.exec(text)) !== null) {
    if (m.index > last) {
      out.push({ kind: 'sep', value: text.slice(last, m.index), key: `${keyPrefix}-s${i}` });
    }
    out.push({ kind: 'word', value: m[0], key: `${keyPrefix}-w${i}` });
    last = m.index + m[0].length;
    i += 1;
  }
  if (last < text.length) {
    out.push({ kind: 'sep', value: text.slice(last), key: `${keyPrefix}-s${i}` });
  }
  return out;
}

export default function ReadingPage() {
  const tx = useChu(CHU_NGHE_DOC);
  const code = String(useParams().code);
  const reduced = usePrefersReducedMotion();

  const [articles, setArticles] = useState<ReadingArticle[] | null>(null);
  // Level filter (A1..C2 / N5..N1 / HSK) — chips appear once items carry level
  // tags; ?level= deep-links from the roadmap land pre-filtered.
  const [levelFilter, setLevelFilter] = useState<string | null>(null);
  useEffect(() => {
    try {
      const lv = new URLSearchParams(window.location.search).get('level');
      if (lv) setLevelFilter(lv);
    } catch { /* ignore */ }
  }, []);

  const [activeId, setActiveId] = useState<number | null>(null);
  const [dict, setDict] = useState<Map<string, DictionaryEntry> | null>(null);

  useEffect(() => {
    let alive = true;
    fetchAllPages(async ({ page, limit }) => {
      const res = await languageApi.reading(code, { page, limit });
      return res.data.data ?? [];
    })
      .then((all) => {
        if (alive) setArticles(all);
      })
      .catch(() => {
        if (alive) setArticles([]);
      });
    return () => {
      alive = false;
    };
  }, [code]);

  // Lazily fetch + index the dictionary the first time a TEXT article opens.
  const loadDictionary = useCallback(() => {
    if (dict) return;
    languageApi
      .dictionary(code)
      .then((res) => {
        const map = new Map<string, DictionaryEntry>();
        for (const e of res.data.data ?? []) {
          const k = e.word.trim().toLowerCase();
          if (k && !map.has(k)) map.set(k, e);
        }
        setDict(map);
      })
      .catch(() => setDict(new Map()));
  }, [code, dict]);

  const active = useMemo(
    () => articles?.find((a) => a.id === activeId) ?? null,
    [articles, activeId],
  );

  return (
    <SectionShell code={code} title={tx.doc} icon={<Newspaper />}>
      {(() => {
        const lvls = [...new Set((articles ?? []).map((x) => x.level).filter(Boolean))] as string[];
        if (lvls.length < 2) return null;
        return (
          <div className="mb-4 -mx-1 flex gap-2 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <Chip active={levelFilter == null} onClick={() => setLevelFilter(null)}>{tx.tatCaCap}</Chip>
            {lvls.map((lv) => (
              <Chip key={lv} active={levelFilter === lv} onClick={() => setLevelFilter(lv)}>{lv}</Chip>
            ))}
          </div>
        );
      })()}
      {articles === null ? (
        <CardsSkeleton count={6} />
      ) : active ? (
        <ArticleDetail
          article={active}
          code={code}
          reduced={reduced}
          dict={dict}
          onNeedDictionary={loadDictionary}
          onBack={() => setActiveId(null)}
        />
      ) : articles.length === 0 ? (
        <EmptyState
          emoji="📰"
          title={tx.chuaCoBaiDoc}
          hint={tx.chuaCoBaiDocMo}
        />
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(levelFilter ? articles.filter((x) => x.level === levelFilter) : articles).map((a) => (
            <ArticleListCard key={a.id} article={a} onOpen={() => setActiveId(a.id)} />
          ))}
        </ul>
      )}
    </SectionShell>
  );
}

// ─── List card ────────────────────────────────────────────────────
function ArticleListCard({ article, onOpen }: { article: ReadingArticle; onOpen: () => void }) {
  const tx = useChu(CHU_NGHE_DOC);
  const thumb =
    article.type === 'IMAGE_LIST' && article.images && article.images.length > 0
      ? getImageUrl(article.images[0])
      : null;
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="card group flex w-full items-center gap-3 rounded-2xl p-3 text-left transition hover:ring-1 hover:ring-ao-nhan/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ao-nhan/50 shadow-[var(--shadow-md)] hover:-translate-y-0.5"
      >
        {thumb ? (
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--bg-surface)]">
            <Image src={thumb} alt={article.title} fill sizes="64px" className="object-cover" />
          </div>
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] text-ao-nhan">
            <Type size={22} />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-text-primary">{article.title}</p>
          <p className="mt-0.5 text-xs text-text-muted">
            {article.type === 'IMAGE_LIST'
              ? tx.soHinh(article.images?.length ?? 0)
              : tx.baiDocVanBan}
          </p>
        </div>
        <ChevronRight size={18} className="shrink-0 text-text-muted transition group-hover:text-ao-nhan" />
      </button>
    </li>
  );
}

// ─── Detail view ──────────────────────────────────────────────────
function ArticleDetail({
  article,
  code,
  reduced,
  dict,
  onNeedDictionary,
  onBack,
}: {
  article: ReadingArticle;
  code: string;
  reduced: boolean;
  dict: Map<string, DictionaryEntry> | null;
  onNeedDictionary: () => void;
  onBack: () => void;
}) {
  const tx = useChu(CHU_NGHE_DOC);
  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-medium text-text-secondary ring-1 ring-[var(--border-color)] transition hover:text-text-primary"
      >
        <ArrowLeft size={16} />{tx.danhSach}</button>
      <h2 className="mb-4 font-heading text-xl font-bold text-text-primary sm:text-2xl">{article.title}</h2>

      {article.type === 'IMAGE_LIST' ? (
        <ImageReader images={article.images ?? []} reduced={reduced} />
      ) : (
        <TextReader article={article} reduced={reduced} dict={dict} onNeedDictionary={onNeedDictionary} />
      )}

      <ReadingQuestions questions={article.questions ?? []} code={code} />
    </div>
  );
}

// ─── Comprehension questions (learner answers; nothing persisted) ──
function ReadingQuestions({ questions, code }: { questions: ReadingQuestion[]; code: string }) {
  const tx = useChu(CHU_NGHE_DOC);
  // Per-question learner state, keyed by question id.
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [written, setWritten] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const mcQuestions = useMemo(() => questions.filter((q) => q.kind === 'mc'), [questions]);
  const allMcChecked = mcQuestions.length > 0 && mcQuestions.every((q) => checked[q.id]);
  const mcScore = mcQuestions.reduce(
    (n, q) => (q.kind === 'mc' && checked[q.id] && picked[q.id] === q.correctIndex ? n + 1 : n),
    0,
  );

  if (!questions.length) return null;

  return (
    <section className="mt-8 border-t border-[var(--border-color)] pt-6">
      <div className="mb-4 flex items-center gap-2">
        <HelpCircle size={18} className="text-ao-nhan" />
        <h3 className="font-heading text-lg font-bold text-text-primary">{tx.cauHoiSo(questions.length)}</h3>
        {allMcChecked && (
          <span className="ml-auto rounded-full bg-ao-nhan/15 px-3 py-1 text-sm font-semibold text-ao-nhan">{tx.tracNghiem(mcScore, mcQuestions.length)}</span>
        )}
      </div>

      <ol className="space-y-4">
        {questions.map((q, i) => (
          <li key={q.id} className="rounded-2xl bg-[var(--bg-surface)] p-4 ring-1 ring-[var(--border-color)] shadow-[var(--shadow-md)]">
            <p className="mb-3 font-medium text-text-primary">
              <span className="mr-1.5 text-text-muted">{i + 1}.</span>
              {q.prompt}
            </p>

            {q.kind === 'mc' ? (
              <McBlock
                q={q}
                picked={picked[q.id]}
                isChecked={!!checked[q.id]}
                onPick={(oi) => !checked[q.id] && setPicked((p) => ({ ...p, [q.id]: oi }))}
                onCheck={() => { if (picked[q.id] == null) return; setChecked((c) => ({ ...c, [q.id]: true })); baoHoc(q.correctIndex === picked[q.id] ? 'dung' : 'sai', { cau: q.id }); }}
              />
            ) : (
              <OpenBlock
                q={q}
                code={code}
                value={written[q.id] ?? ''}
                revealed={!!revealed[q.id]}
                onWrite={(v) => setWritten((w) => ({ ...w, [q.id]: v }))}
                onReveal={() => setRevealed((r) => ({ ...r, [q.id]: true }))}
              />
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function McBlock({
  q,
  picked,
  isChecked,
  onPick,
  onCheck,
}: {
  q: Extract<ReadingQuestion, { kind: 'mc' }>;
  picked: number | undefined;
  isChecked: boolean;
  onPick: (oi: number) => void;
  onCheck: () => void;
}) {
  const tx = useChu(CHU_NGHE_DOC);
  return (
    <div className="space-y-2">
      {q.options.map((opt, oi) => {
        const isPicked = picked === oi;
        const isCorrect = q.correctIndex === oi;
        // After checking: correct answer → green; the wrong one you picked → red.
        let cls = 'border-[var(--border-color)] bg-[var(--bg-primary)]';
        if (isChecked && isCorrect) cls = 'border-ao-dung/60 bg-ao-dung/10';
        else if (isChecked && isPicked && !isCorrect) cls = 'border-ao-sai/60 bg-ao-sai/10';
        else if (!isChecked && isPicked) cls = 'border-ao-nhan/60 bg-ao-nhan/10';
        return (
          <button
            key={oi}
            type="button"
            onClick={() => onPick(oi)}
            disabled={isChecked}
            className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition ${cls}`}
          >
            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${isPicked ? 'border-ao-nhan text-ao-nhan' : 'border-[var(--border-color)] text-text-muted'}`}>
              {String.fromCharCode(65 + oi)}
            </span>
            <span className="flex-1 text-text-primary">{opt}</span>
            {isChecked && isCorrect && <CheckCircle2 size={18} className="text-ao-dung" />}
            {isChecked && isPicked && !isCorrect && <XCircle size={18} className="text-ao-sai" />}
          </button>
        );
      })}

      {!isChecked ? (
        <button
          type="button"
          onClick={onCheck}
          disabled={picked == null}
          className="mt-1 rounded-xl bg-ao-nhan px-4 py-2 text-sm font-semibold text-ao-tren transition hover:opacity-90 disabled:opacity-40"
        >{tx.kiemTra}</button>
      ) : (
        <p className={`mt-1 text-sm font-medium ${picked === q.correctIndex ? 'text-ao-dung' : 'text-ao-sai'}`}>
          {picked === q.correctIndex ? tx.chinhXac : tx.chuaDung(String.fromCharCode(65 + q.correctIndex))}
        </p>
      )}

      {isChecked && q.explanation && (
        <p className="rounded-xl bg-[var(--bg-primary)] px-3 py-2 text-sm text-text-secondary ring-1 ring-[var(--border-color)]">
          💡 {q.explanation}
        </p>
      )}
      {isChecked && <GhiChuTiengViet chu={q.explanation} className="mt-1 text-xs text-text-muted" />}
    </div>
  );
}

const GRADE_VERDICT = (tx: Tx): Record<AiGradeResult['verdict'], { label: string; cls: string }> => ({
  good: { label: tx.tot, cls: 'text-ao-dung' },
  ok: { label: tx.kha, cls: 'text-ao-phu' },
  poor: { label: tx.canCaiThien, cls: 'text-ao-cam' },
});

function OpenBlock({
  q,
  code,
  value,
  revealed,
  onWrite,
  onReveal,
}: {
  q: Extract<ReadingQuestion, { kind: 'open' }>;
  code: string;
  value: string;
  revealed: boolean;
  onWrite: (v: string) => void;
  onReveal: () => void;
}) {
  const tx = useChu(CHU_NGHE_DOC);
  const nt = useTieng();
  const router = useRouter();
  const { isPro } = usePro();
  const [grading, setGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [grade, setGrade] = useState<AiGradeResult | null>(null);

  const runGrade = async () => {
    if (!isPro) { router.push('/pro'); return; }
    if (!value.trim()) return;
    setGrading(true);
    setGradeError(null);
    try {
      const r = await languageApi.gradeAnswer({
        languageCode: code,
        prompt: q.prompt,
        answer: value,
        sampleAnswer: q.sampleAnswer || undefined,
      });
      setGrade(r.data.data ?? null);
    } catch (e: unknown) {
      const msg = loiMayChu(e, nt, tx.loiCham);
      setGradeError(msg);
    } finally {
      setGrading(false);
    }
  };

  const gv = grade ? GRADE_VERDICT(tx)[grade.verdict] : null;

  return (
    <div className="space-y-2">
      <textarea
        value={value}
        onChange={(e) => onWrite(e.target.value)}
        placeholder={tx.vietTraLoi}
        rows={3}
        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-text-primary outline-none focus:border-ao-nhan/60"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={runGrade}
          disabled={grading || !value.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-ao-nhan/15 px-3 py-2 text-sm font-semibold text-ao-nhan ring-1 ring-ao-nhan/30 transition hover:bg-ao-nhan/25 disabled:opacity-50"
        >
          {grading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
          {grading ? tx.dangCham : tx.chamAi}
          {!isPro && <span className="rounded-full bg-ao-nhan/25 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none">Pro</span>}
        </button>
        {(q.sampleAnswer || q.explanation) && !revealed && (
          <button
            type="button"
            onClick={onReveal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-primary)] px-3 py-2 text-sm font-medium text-text-secondary ring-1 ring-[var(--border-color)] transition hover:text-text-primary"
          >
            <Eye size={15} /> {tx.xemDapAn}</button>
        )}
      </div>

      {gradeError && (
        <p className="rounded-xl bg-ao-cam/10 px-3 py-2 text-sm text-ao-cam ring-1 ring-ao-cam/30">{gradeError}</p>
      )}

      {grade && gv && (
        <div className="space-y-2 rounded-xl bg-[var(--bg-primary)] p-3 ring-1 ring-[var(--border-color)]">
          <div className="flex items-center gap-3">
            <div className={gv.cls}>
              <ProgressRing value={grade.score} size={54} label={`${grade.score}`} />
            </div>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-semibold ${gv.cls}`}>{gv.label}</p>
              {grade.feedback && <p className="mt-0.5 text-sm text-text-secondary">{grade.feedback}</p>}
            </div>
          </div>
          {grade.corrected && (
            <div className="rounded-lg bg-ao-dung/10 px-3 py-2 text-sm ring-1 ring-ao-dung/30">
              <span className="mb-0.5 block text-xs font-semibold text-ao-dung">{tx.goiYSua}</span>
              <span className="whitespace-pre-wrap text-text-primary">{grade.corrected}</span>
            </div>
          )}
        </div>
      )}

      {revealed && (
        <div className="space-y-2">
          {q.sampleAnswer && (
            <div className="rounded-xl bg-ao-dung/10 px-3 py-2 text-sm ring-1 ring-ao-dung/30">
              <span className="mb-0.5 block text-xs font-semibold text-ao-dung">{tx.dapAnMau}</span>
              <span className="whitespace-pre-wrap text-text-primary">{q.sampleAnswer}</span>
            </div>
          )}
          {q.explanation && (
            <p className="rounded-xl bg-[var(--bg-primary)] px-3 py-2 text-sm text-text-secondary ring-1 ring-[var(--border-color)]">
              💡 {q.explanation}
            </p>
          )}
          <GhiChuTiengViet chu={q.explanation} className="mt-1 text-xs text-text-muted" />
        </div>
      )}
    </div>
  );
}

// ─── IMAGE_LIST reader + lightbox ─────────────────────────────────
function ImageReader({ images, reduced }: { images: string[]; reduced: boolean }) {
  const tx = useChu(CHU_NGHE_DOC);
  const [lightbox, setLightbox] = useState<number | null>(null);
  if (images.length === 0) {
    return <EmptyState emoji="🖼️" title={tx.chuaCoHinh} />;
  }
  return (
    <>
      <div className="flex flex-col gap-3">
        {images.map((img, i) => (
          <button
            key={`${img}-${i}`}
            type="button"
            onClick={() => setLightbox(i)}
            className="group relative w-full overflow-hidden rounded-2xl bg-[var(--bg-surface)] ring-1 ring-[var(--border-color)] focus:outline-none focus-visible:ring-2 focus-visible:ring-ao-nhan/50"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getImageUrl(img)}
              alt={tx.trangSo(i + 1)}
              className="w-full object-contain"
              loading="lazy"
            />
            <span className="pointer-events-none absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
              <ZoomIn size={13} /> {tx.trangSo(i + 1)}</span>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {lightbox !== null && (
          <Lightbox
            images={images}
            index={lightbox}
            reduced={reduced}
            onIndex={setLightbox}
            onClose={() => setLightbox(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function Lightbox({
  images,
  index,
  reduced,
  onIndex,
  onClose,
}: {
  images: string[];
  index: number;
  reduced: boolean;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const tx = useChu(CHU_NGHE_DOC);
  const [zoom, setZoom] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const dur = reduced ? 0 : 0.2;

  const go = useCallback(
    (dir: 1 | -1) => {
      setZoom(false);
      onIndex((index + dir + images.length) % images.length);
    },
    [index, images.length, onIndex],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex flex-col bg-black/90"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: dur, ease: 'easeOut' } }}
      transition={{ duration: dur, ease: 'easeOut' }}
      style={{ pointerEvents: 'auto' }}
      onClick={onClose}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 text-white" onClick={(e) => e.stopPropagation()}>
        <span className="rounded-full bg-white/10 px-3 py-1 text-sm">
          {index + 1} / {images.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => !z)}
            aria-pressed={zoom}
            aria-label={tx.phongTo}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition ${
              zoom ? 'bg-ao-nhan/40' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            <ZoomIn size={18} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={tx.dong}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Image stage */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-auto p-2"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchStartX.current;
          const end = e.changedTouches[0]?.clientX ?? null;
          if (start !== null && end !== null && Math.abs(end - start) > 50) {
            go(end < start ? 1 : -1);
          }
          touchStartX.current = null;
        }}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={tx.trangTruoc}
            className="absolute left-2 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25"
          >
            <ChevronLeft size={22} />
          </button>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={index}
          src={getImageUrl(images[index])}
          alt={tx.trangSo(index + 1)}
          onClick={() => setZoom((z) => !z)}
          className="max-h-full max-w-full origin-center cursor-zoom-in select-none object-contain transition-transform duration-200"
          style={{ transform: zoom ? 'scale(1.9)' : 'scale(1)', cursor: zoom ? 'zoom-out' : 'zoom-in' }}
          draggable={false}
        />
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={tx.trangSau}
            className="absolute right-2 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25"
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>
    </motion.div>
  );
}

// ─── TEXT reader + tap-a-word dictionary ──────────────────────────
function TextReader({
  article,
  reduced,
  dict,
  onNeedDictionary,
}: {
  article: ReadingArticle;
  reduced: boolean;
  dict: Map<string, DictionaryEntry> | null;
  onNeedDictionary: () => void;
}) {
  const tx = useChu(CHU_NGHE_DOC);
  const [fontScale, setFontScale] = useState(1);
  const [showTranslation, setShowTranslation] = useState(false);
  const [selected, setSelected] = useState<DictionaryEntry | null>(null);

  useEffect(() => {
    onNeedDictionary();
  }, [onNeedDictionary]);

  const paragraphs = useMemo(
    () => htmlToParagraphs(article.content ?? ''),
    [article.content],
  );

  const tokenized = useMemo(
    () => paragraphs.map((p, i) => tokenize(p, `p${i}`)),
    [paragraphs],
  );

  const fontSize = `${Math.round(17 * fontScale)}px`;

  return (
    <div>
      {/* Font controls */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)] p-1 ring-1 ring-[var(--border-color)]">
          <button
            type="button"
            onClick={() => setFontScale((s) => Math.max(0.8, +(s - 0.1).toFixed(2)))}
            aria-label={tx.giamCo}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-text-secondary transition hover:text-ao-nhan"
          >
            <AArrowDown size={18} />
          </button>
          <span className="min-w-[3ch] text-center text-xs font-medium text-text-muted">
            {Math.round(fontScale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setFontScale((s) => Math.min(1.8, +(s + 0.1).toFixed(2)))}
            aria-label={tx.tangCo}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-text-secondary transition hover:text-ao-nhan"
          >
            <AArrowUp size={18} />
          </button>
        </div>
        {article.translation && (
          <button
            type="button"
            onClick={() => setShowTranslation((v) => !v)}
            aria-pressed={showTranslation}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition ${
              showTranslation
                ? 'bg-ao-phu/20 text-ao-phu ring-ao-phu/40'
                : 'bg-[var(--bg-surface)] text-text-secondary ring-[var(--border-color)] hover:text-text-primary'
            }`}
          >
            {showTranslation ? tx.anDich : tx.hienBanDich}
          </button>
        )}
      </div>

      {/* Reading body (tokenized) */}
      <article
        className="card break-words rounded-2xl p-4 leading-relaxed text-text-primary sm:p-6 shadow-[var(--shadow-md)]"
        style={{ fontSize }}
      >
        {tokenized.length === 0 ? (
          <p className="text-text-muted">{tx.chuaCoNoiDung}</p>
        ) : (
          tokenized.map((tokens, pi) => (
            <p key={`para-${pi}`} className="mb-4 last:mb-0">
              {tokens.map((tk) => {
                if (tk.kind === 'sep') return <span key={tk.key}>{tk.value}</span>;
                const entry = dict?.get(tk.value.toLowerCase());
                if (!entry) return <span key={tk.key}>{tk.value}</span>;
                return (
                  <button
                    key={tk.key}
                    type="button"
                    onClick={() => setSelected(entry)}
                    className="rounded-sm underline decoration-ao-nhan/50 decoration-dotted underline-offset-4 transition hover:bg-ao-nhan/10 hover:decoration-ao-nhan"
                  >
                    {tk.value}
                  </button>
                );
              })}
            </p>
          ))
        )}
      </article>

      {/* Vietnamese translation */}
      <AnimatePresence initial={false}>
        {showTranslation && article.translation && (
          <motion.div
            key="translation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0, transition: { duration: reduced ? 0 : 0.2, ease: 'easeOut' } }}
            transition={{ duration: reduced ? 0 : 0.24, ease: 'easeOut' }}
            style={{ overflow: 'hidden', pointerEvents: 'auto' }}
          >
            <div className="mt-4 rounded-2xl border border-ao-phu/30 bg-ao-phu/5 p-4 sm:p-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ao-phu">{tx.banDich}</p>
              <div
                className="prose-language lang-prose max-w-full break-words leading-relaxed text-text-secondary"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(article.translation) }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Word sheet */}
      <AnimatePresence>
        {selected && <WordSheet entry={selected} reduced={reduced} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </div>
  );
}

function WordSheet({
  entry,
  reduced,
  onClose,
}: {
  entry: DictionaryEntry;
  reduced: boolean;
  onClose: () => void;
}) {
  const tx = useChu(CHU_NGHE_DOC);
  const dur = reduced ? 0 : 0.24;
  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: dur, ease: 'easeOut' } }}
      transition={{ duration: dur, ease: 'easeOut' }}
      style={{ pointerEvents: 'auto' }}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/50" />
      <motion.div
        className="card relative z-10 w-full max-w-md rounded-t-2xl p-5 sm:rounded-2xl"
        initial={{ y: reduced ? 0 : 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: reduced ? 0 : 40, opacity: 0, transition: { duration: dur, ease: 'easeOut' } }}
        transition={{ duration: dur, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="break-words font-heading text-xl font-bold text-text-primary">{entry.word}</h3>
            {entry.pronunciations.length > 0 && (
              <p className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-sm text-text-muted">
                {entry.pronunciations.map((p, i) => (
                  <span key={`${p.type}-${i}`}>
                    <span className="text-text-secondary">{p.type}:</span> {p.value}
                  </span>
                ))}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <SpeakerButton text={entry.word} />
            <button
              type="button"
              onClick={onClose}
              aria-label={tx.dong}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-text-muted transition hover:bg-[var(--bg-surface)] hover:text-text-primary"
            >
              <X size={18} />
            </button>
          </div>
        </div>
        <p className="mt-3 text-text-primary">{entry.meaningVi}</p>
      </motion.div>
    </motion.div>
  );
}
