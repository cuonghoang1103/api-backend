'use client';
/**
 * My Language — Q&A section page.
 *  • Accordion mode: tap a question → answer expands with pronunciation,
 *    meaning (VI) and a speaker button.
 *  • Random mode ("Câu hỏi ngẫu nhiên"): reflex training — a full card shows
 *    one random question; reveal answer; shuffle to the next.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { HelpCircle, ChevronDown, Shuffle } from 'lucide-react';
import { fetchAllPages, languageApi } from '@/lib/language-api';
import { CAC_CHU_DE_HOI_DAP, chuDeHoiDap, moHoiDap, type ChuDeHoiDap, type HoiDapMo } from '@/lib/hoiDap';
import type { QnaItem } from '@/types/language';
import { Chip,
  SectionShell,
  SpeakerButton,
  EmptyState,
  CardsSkeleton,
  usePrefersReducedMotion,
} from '@/components/language/primitives';
import { useChu } from '@/app/language/chu/chung';
import { useNoiDung } from '@/app/language/chu/noiDung';
import { CHU_NGHE_DOC } from '@/app/language/chu/ngheDoc';

export default function QnaPage() {
  const tx = useChu(CHU_NGHE_DOC);
  const nd = useNoiDung('hoiThoai');
  const code = String(useParams().code);
  const reduced = usePrefersReducedMotion();

  const [items, setItems] = useState<QnaItem[] | null>(null);
  // Level filter (A1..C2 / N5..N1 / HSK) — chips appear once items carry level
  // tags; ?level= deep-links from the roadmap land pre-filtered.
  const [levelFilter, setLevelFilter] = useState<string | null>(null);
  useEffect(() => {
    try {
      const lv = new URLSearchParams(window.location.search).get('level');
      if (lv) setLevelFilter(lv);
    } catch { /* ignore */ }
  }, []);

  // Chủ đề (phỏng vấn, quay vlog…): chỉ có ở bộ câu soạn hai mức; ?chu-de= mở thẳng một chủ đề.
  const [chuDe, setChuDe] = useState<ChuDeHoiDap | null>(null);
  useEffect(() => {
    const cd = new URLSearchParams(window.location.search).get('chu-de');
    if (cd && (CAC_CHU_DE_HOI_DAP as string[]).includes(cd)) setChuDe(cd as ChuDeHoiDap);
  }, []);
  const coChuDe = useMemo(() => CAC_CHU_DE_HOI_DAP.filter((k) => (items ?? []).some((x) => chuDeHoiDap(x.question) === k)), [items]);
  const loc = useMemo(() => (items ?? []).filter((x) => (!levelFilter || x.level === levelFilter) && (!chuDe || !coChuDe.length || chuDeHoiDap(x.question) === chuDe)), [items, levelFilter, chuDe, coChuDe]);

  const [randomMode, setRandomMode] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchAllPages(async ({ page, limit }) => {
      const res = await languageApi.qna(code, { page, limit });
      return res.data.data ?? [];
    })
      .then((all) => {
        if (alive) setItems(all);
      })
      .catch(() => {
        if (alive) setItems([]);
      });
    return () => {
      alive = false;
    };
  }, [code]);

  const toggle = (
    <button
      type="button"
      onClick={() => setRandomMode((v) => !v)}
      aria-pressed={randomMode}
      disabled={!items || items.length === 0}
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 transition disabled:cursor-not-allowed disabled:opacity-50 ${
        randomMode
          ? 'bg-ao-cam/20 text-ao-cam ring-ao-cam/40'
          : 'bg-[var(--bg-surface)] text-text-secondary ring-[var(--border-color)] hover:text-text-primary'
      }`}
    >
      <Shuffle size={16} />{tx.cauNgauNhien}</button>
  );

  return (
    <SectionShell code={code} title="Q&A" icon={<HelpCircle />} right={toggle}>
      {coChuDe.length > 1 && (
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={tx.chuDe}>
          <Chip active={chuDe == null} onClick={() => setChuDe(null)}>{tx.moiChuDe}</Chip>
          {coChuDe.map((k) => <Chip key={k} active={chuDe === k} onClick={() => setChuDe(k)}>{tx.tenChuDeHoiDap[k]}</Chip>)}
        </div>
      )}
      {(() => {
        const lvls = [...new Set((items ?? []).map((x) => x.level).filter(Boolean))] as string[];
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
      {items === null ? (
        <CardsSkeleton count={5} />
      ) : items.length === 0 ? (
        <EmptyState
          emoji="💬"
          title={tx.chuaCoCauHoi}
          hint={tx.chuaCoCauHoiMo}
        />
      ) : loc.length === 0 ? (
        <EmptyState emoji="🔎" title={tx.khongCoCauLoc} hint={tx.khongCoCauLocMo} />
      ) : randomMode ? (
        <RandomMode key={`${chuDe}-${levelFilter}`} items={loc} reduced={reduced} />
      ) : (
        <Accordion items={loc} reduced={reduced} />
      )}
    </SectionShell>
  );
}

// ─── Accordion mode ───────────────────────────────────────────────
function Accordion({ items, reduced }: { items: QnaItem[]; reduced: boolean }) {
  const nd = useNoiDung('hoiThoai');
  const [openId, setOpenId] = useState<number | null>(null);
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item) => {
        const open = openId === item.id;
        return (
          <li key={item.id} className="card overflow-hidden rounded-2xl shadow-[var(--shadow-md)]">
            <button
              type="button"
              onClick={() => setOpenId(open ? null : item.id)}
              aria-expanded={open}
              className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-[var(--bg-surface)]"
            >
              <span className="min-w-0 flex-1 break-words font-medium text-text-primary">{nd(item.question)}</span>
              <motion.span
                animate={{ rotate: open ? 180 : 0 }}
                transition={{ duration: reduced ? 0 : 0.2, ease: 'easeOut' }}
                className="shrink-0 text-text-muted"
              >
                <ChevronDown size={18} />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key="body"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0, transition: { duration: reduced ? 0 : 0.2, ease: 'easeOut' } }}
                  transition={{ duration: reduced ? 0 : 0.24, ease: 'easeOut' }}
                  style={{ overflow: 'hidden', pointerEvents: 'auto' }}
                >
                  <AnswerBody item={item} />
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}

/** Câu soạn hai mức: câu ngắn để đáp ngay, câu đầy đủ để nói thêm, mỗi câu một nút loa. */
function HaiMuc({ item, mo }: { item: QnaItem; mo: HoiDapMo }) {
  const tx = useChu(CHU_NGHE_DOC);
  return (
    <div className="flex flex-col gap-4 text-left">
      <div className="flex items-start gap-2">
        <p className="min-w-0 flex-1 break-words text-text-secondary">{mo.nghiaHoi}</p>
        <SpeakerButton text={item.question} rate={0.85} label={tx.ngheCauHoi} />
      </div>
      {([[tx.cauNgan, mo.ngan, mo.nghiaNgan, 'text-lg font-semibold text-ao-nhan'], [tx.cauDayDu, mo.day, mo.nghiaDay, 'font-medium text-text-primary']] as const).map(([nhan, cau, nghia, kieu]) => (
        <div key={nhan}>
          <p className="text-sm text-text-muted">{nhan}</p>
          <div className="flex items-start gap-2">
            <p className={`min-w-0 flex-1 break-words ${kieu}`}>{cau}</p>
            <SpeakerButton text={cau} rate={0.85} />
          </div>
          <p className="mt-1 break-words text-text-secondary">{nghia}</p>
        </div>
      ))}
      <p className="break-words text-sm text-text-secondary"><span className="font-semibold text-text-primary">{tx.meo}</span> {mo.meo}</p>
    </div>
  );
}

function AnswerBody({ item }: { item: QnaItem }) {
  const nd = useNoiDung('hoiThoai');
  const mo = moHoiDap(item);
  if (mo) return <div className="border-t border-[var(--border-color)] px-4 pb-4 pt-3"><HaiMuc item={item} mo={mo} /></div>;
  return (
    <div className="border-t border-[var(--border-color)] px-4 pb-4 pt-3">
      <div className="flex items-start gap-2">
        <p className="min-w-0 flex-1 break-words text-lg font-semibold text-ao-nhan">{nd(item.answer)}</p>
        <SpeakerButton text={item.answer} audioUrl={item.audioUrl} rate={0.85} />
      </div>
      {item.pronunciation && <p className="mt-1 text-sm text-text-muted">{item.pronunciation}</p>}
      {item.meaningVi && <p className="mt-2 text-text-secondary">{item.meaningVi}</p>}
    </div>
  );
}

// ─── Random / reflex mode ─────────────────────────────────────────
function RandomMode({ items, reduced }: { items: QnaItem[]; reduced: boolean }) {
  const tx = useChu(CHU_NGHE_DOC);
  const nd = useNoiDung('hoiThoai');
  const pickRandom = useCallback(
    (excludeId?: number) => {
      if (items.length === 1) return 0;
      let idx = Math.floor(Math.random() * items.length);
      if (excludeId !== undefined) {
        let guard = 0;
        while (items[idx].id === excludeId && guard < 20) {
          idx = Math.floor(Math.random() * items.length);
          guard += 1;
        }
      }
      return idx;
    },
    [items],
  );

  const [index, setIndex] = useState<number>(() => Math.floor(Math.random() * items.length));
  const [revealed, setRevealed] = useState(false);

  const current = items[index];
  const mo = moHoiDap(current);
  const dur = reduced ? 0 : 0.24;

  const next = useCallback(() => {
    setRevealed(false);
    setIndex((prev) => pickRandom(items[prev]?.id));
  }, [pickRandom, items]);

  const answered = useMemo(() => revealed, [revealed]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-xl" style={{ minHeight: 320 }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${current.id}-${revealed ? 'a' : 'q'}`}
            initial={{ opacity: 0, y: reduced ? 0 : 24, rotate: reduced ? 0 : -1 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : -24, rotate: reduced ? 0 : 1, transition: { duration: dur, ease: 'easeOut' } }}
            transition={{ duration: dur, ease: 'easeOut' }}
            style={{ pointerEvents: 'auto' }}
            className="card flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-3xl p-6 text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-ao-cam">{tx.cauHoi}</span>
            <p className="max-w-full break-words text-xl font-bold text-text-primary sm:text-2xl">{nd(current.question)}</p>

            {answered && mo && <div className="mt-2 w-full border-t border-[var(--border-color)] pt-4"><HaiMuc item={current} mo={mo} /></div>}
            {answered && !mo && (
              <div className="mt-2 w-full border-t border-[var(--border-color)] pt-4">
                <div className="flex items-center justify-center gap-2">
                  <p className="max-w-full break-words text-lg font-semibold text-ao-nhan sm:text-xl">{nd(current.answer)}</p>
                  <SpeakerButton text={current.answer} audioUrl={current.audioUrl} rate={0.85} />
                </div>
                {current.pronunciation && (
                  <p className="mt-1 text-sm text-text-muted">{current.pronunciation}</p>
                )}
                {current.meaningVi && <p className="mt-2 text-text-secondary">{current.meaningVi}</p>}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-6 flex items-center gap-3">
        {!revealed ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="rounded-full bg-ao-nhan/20 px-5 py-2.5 font-medium text-ao-nhan ring-1 ring-ao-nhan/40 transition hover:bg-ao-nhan/30"
          >{tx.hienDapAn}</button>
        ) : (
          <button
            type="button"
            onClick={next}
            className="inline-flex items-center gap-2 rounded-full bg-ao-cam/20 px-5 py-2.5 font-medium text-ao-cam ring-1 ring-ao-cam/40 transition hover:bg-ao-cam/30"
          >
            <Shuffle size={17} />{tx.cauTiepTheo}</button>
        )}
      </div>
    </div>
  );
}
