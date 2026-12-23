'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, BookOpen, Info, X } from 'lucide-react';
import type { Course } from '@/types';
import type { CatCombo, CatFaculty, CatMajor } from '@/data/academyCatalog';
import { COURSE_HINTS, phaseOf, type CareerOutcome } from '@/data/academyRoadmap';
import { isPlaceholderCode, subjectName } from '@/data/fptuCurriculum';
import { useTranslation } from '@/context/LocaleContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn, pickLang } from '@/lib/utils';
import { CHU_SO_DO_V2, type NgonNguSoDo } from './chuSoDoV2';
import { TheMonSoDoV2 } from './TheMonSoDoV2';
import s from './soDoV2.module.css';

export interface PhaseGroupV2 {
  readonly key: string;
  readonly label: string;
  readonly sems: readonly number[];
  codes: string[];
}

export interface SoDoMonV2Props {
  locale: 'vi' | 'en';
  faculty: CatFaculty | undefined;
  major: CatMajor | undefined;
  combo: CatCombo | undefined;
  career: CareerOutcome;
  plan: { semester: number; codes: string[] }[];
  phaseGroups: readonly PhaseGroupV2[];
  coursesByCode: Map<string, Course>;
  isProject: (code: string) => boolean;
  projectCodes: string[];
  selected: string | null;
  setSelected: (code: string | null) => void;
  selCourse: Course | undefined;
  selName: string;
  selSemester: number;
  selHint: string;
  backToAcademy: () => void;
  /** Đặt dưới cùng, trong cùng cột nội dung. */
  cuoiTrang?: ReactNode;
}

interface ChiTietMonCache {
  code: string;
  name: string;
  semester: number;
  phaseKey: string;
  phaseLabelFallback: string;
  hint: string;
  course: Course | undefined;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const INDENT_BY_PHASE: Record<string, string> = {
  foundation: 'sm:pl-0',
  core: 'sm:pl-4',
  ojt: 'sm:pl-8',
  advanced: 'sm:pl-12',
};

export default function SoDoMonV2({
  locale,
  faculty,
  major,
  combo,
  career,
  plan,
  phaseGroups,
  coursesByCode,
  isProject,
  projectCodes,
  selected,
  setSelected,
  selCourse,
  selName,
  selSemester,
  selHint,
  backToAcademy,
  cuoiTrang,
}: SoDoMonV2Props) {
  const { locale: ctxLocale } = useTranslation();
  const nn: NgonNguSoDo = (ctxLocale || locale) === 'en' ? 'en' : 'vi';
  const en = nn === 'en';
  const t = CHU_SO_DO_V2[nn];

  const careerHeadingId = useId();
  const pyramidHeadingId = useId();
  const timelineHeadingId = useId();
  const sheetTitleId = useId();

  const triggerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);

  const [veSheet, setVeSheet] = useState(false);
  const [sheetHien, setSheetHien] = useState(false);
  const [chiTietCache, setChiTietCache] = useState<ChiTietMonCache | null>(null);

  const dangMo = Boolean(selected);

  // Keep snapshot of active subject details so exit transition preserves content cleanly.
  useEffect(() => {
    if (!selected) return;
    const proj = isProject(selected);
    const effectiveSem = selSemester > 0 ? selSemester : proj ? 6 : 0;
    const ph = phaseOf(effectiveSem > 0 ? effectiveSem : 1);
    const effectiveHint =
      selSemester === 0 && proj
        ? COURSE_HINTS[selected.trim().toUpperCase()] || phaseOf(6).desc
        : selHint;

    setChiTietCache({
      code: selected,
      name: selName,
      semester: effectiveSem,
      phaseKey: ph.key,
      phaseLabelFallback: ph.label,
      hint: effectiveHint,
      course: selCourse,
    });
  }, [selected, isProject, selSemester, selHint, selName, selCourse]);

  // Mount and animate responsive sheet (200ms slide/fade; instant when reduced motion is requested).
  useEffect(() => {
    if (dangMo) {
      setVeSheet(true);
      const giam =
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.classList.contains('reduce-motion');
      if (giam) {
        setSheetHien(true);
        return undefined;
      }
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setSheetHien(true));
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    setSheetHien(false);
    const giam =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('reduce-motion');
    if (giam) {
      setVeSheet(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setVeSheet(false), 200);
    return () => window.clearTimeout(timer);
  }, [dangMo]);

  // Body scroll lock, Escape close, Tab trap, and focus restoration.
  useEffect(() => {
    if (!dangMo) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
      return undefined;
    }

    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      if (!triggerRef.current && document.activeElement instanceof HTMLElement) {
        triggerRef.current = document.activeElement;
      }
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setSelected(null);
        return;
      }
      if (e.key === 'Tab') {
        const panel = panelRef.current;
        if (!panel) return;
        const focusables = Array.from(
          panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        const active = document.activeElement;

        if (e.shiftKey) {
          if (active === first || !panel.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !panel.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [dangMo, setSelected]);

  // Move focus to the close button once the dialog mounts.
  useEffect(() => {
    if (dangMo && veSheet) {
      closeBtnRef.current?.focus();
    }
  }, [dangMo, veSheet]);

  const onSelectMon = useCallback(
    (code: string, trigger: HTMLButtonElement) => {
      triggerRef.current = trigger;
      setSelected(code);
    },
    [setSelected],
  );

  const dongSheet = useCallback(() => {
    setSelected(null);
  }, [setSelected]);

  const realCodeCount = useMemo(() => {
    const seen = new Set<string>();
    for (const row of plan) {
      for (const c of row.codes) {
        if (!isPlaceholderCode(c)) {
          seen.add(c.trim().toUpperCase());
        }
      }
    }
    return seen.size;
  }, [plan]);

  const metaParts = useMemo(() => {
    const facName = faculty ? (en ? faculty.name : faculty.nameVi) : '';
    const majName = major ? (en ? major.name : major.nameVi) : '';
    const comName = combo ? (en ? combo.name : combo.nameVi) : '';
    return [
      facName,
      majName,
      comName,
      realCodeCount > 0 ? t.soMon(realCodeCount) : '',
    ].filter(Boolean);
  }, [faculty, major, combo, en, realCodeCount, t]);

  const sheetCaption = useMemo(() => {
    if (!chiTietCache) return '';
    const phaseLabel = t.tang[chiTietCache.phaseKey] ?? chiTietCache.phaseLabelFallback;
    return [
      chiTietCache.code,
      phaseLabel,
      chiTietCache.semester > 0 ? t.hocKy(chiTietCache.semester) : '',
    ]
      .filter(Boolean)
      .join(' · ');
  }, [chiTietCache, t]);

  return (
    <div className="min-h-screen bg-ct-canvas pb-20 pt-20 text-ct-text sm:pt-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* 1. Header */}
        <header>
          <Button
            variant="ghost"
            size="sm"
            onClick={backToAcademy}
            className="-ml-3 mb-1.5 min-h-10 sm:hidden"
          >
            {t.veAcademy}
          </Button>

          <nav
            aria-label={t.breadcrumbNhan}
            className="mb-1.5 hidden text-ct-xs text-ct-text-3 sm:block"
          >
            <ol className="flex items-center gap-1.5">
              <li>
                <button
                  type="button"
                  onClick={backToAcademy}
                  className="ct-anim ct-focus rounded-ct-xs transition-colors duration-[120ms] hover:text-ct-text focus:outline-none max-lg:-my-2.5 max-lg:inline-flex max-lg:min-h-10 max-lg:items-center"
                >
                  {t.fptuAcademy}
                </button>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-ct-text-2">
                {t.tieuDe}
              </li>
            </ol>
          </nav>

          <h1 className="font-ct-heading text-ct-h1 font-semibold text-ct-text [text-wrap:balance]">
            {t.tieuDe}
          </h1>

          {metaParts.length > 0 && (
            <p className="mt-2 text-ct-sm tabular-nums text-ct-text-2 sm:mt-3">
              {metaParts.join(' · ')}
            </p>
          )}
        </header>

        {/* 2. Career outcomes */}
        <section
          aria-labelledby={careerHeadingId}
          className="mt-10 border-t border-ct-border pt-10"
        >
          <h2
            id={careerHeadingId}
            className="font-ct-heading text-ct-h3 font-semibold text-ct-text"
          >
            {t.raTruongTieuDe}
          </h2>
          <p className="mt-2 max-w-[68ch] text-ct-body text-ct-text-2">{career.summary}</p>

          {career.roles.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {career.roles.map((role) => (
                <li
                  key={role}
                  className="inline-flex h-8 items-center rounded-full border border-ct-border bg-ct-surface px-3 text-ct-xs text-ct-text-2"
                >
                  {role}
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 flex items-center gap-2 text-ct-sm text-ct-text-3">
            <Info size={16} aria-hidden="true" className="shrink-0 text-ct-text-3" />
            <span>{t.goiYBamMon}</span>
          </p>
        </section>

        {/* 3. Four curriculum layers */}
        {plan.length > 0 && (
          <section
            aria-labelledby={pyramidHeadingId}
            className="mt-10 border-t border-ct-border pt-10"
          >
            <h2
              id={pyramidHeadingId}
              className="font-ct-heading text-ct-h3 font-semibold text-ct-text"
            >
              {t.bonTangTieuDe}
            </h2>
            <p className="mt-1 max-w-[68ch] text-ct-sm text-ct-text-2">{t.bonTangMoTa}</p>

            <div className="mt-4 divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface">
              {phaseGroups.map((ph) => {
                const dau = ph.sems[0] ?? 1;
                const cuoi = ph.sems[ph.sems.length - 1] ?? dau;
                const nhanKy = dau === cuoi ? t.kyDon(dau) : t.kyKhoang(dau, cuoi);
                const nhanTang = t.tang[ph.key] ?? ph.label;
                const indent = INDENT_BY_PHASE[ph.key] ?? 'sm:pl-0';

                return (
                  <div
                    key={ph.key}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:gap-6 sm:px-5 sm:py-4"
                  >
                    <div className="sm:w-[200px] sm:shrink-0">
                      <p className="text-ct-caption uppercase tracking-[0.06em] tabular-nums text-ct-text-3">
                        {nhanKy}
                      </p>
                      <p className="mt-0.5 text-ct-sm font-semibold text-ct-text">{nhanTang}</p>
                    </div>

                    <div className={cn('min-w-0 flex-1', indent)}>
                      {ph.codes.length === 0 ? (
                        <span className="text-ct-xs text-ct-text-3">—</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {ph.codes.map((code) => {
                            const c = coursesByCode.get(code.trim().toUpperCase());
                            const proj = isProject(code);
                            const title = c
                              ? pickLang(c.title, nn)
                              : (subjectName(code) ?? code);
                            return (
                              <button
                                key={code}
                                type="button"
                                onClick={(e) => onSelectMon(code, e.currentTarget)}
                                title={title}
                                className={cn(
                                  'ct-anim ct-focus inline-flex h-10 items-center rounded-ct-sm border bg-ct-surface-2 px-2.5 text-ct-xs font-semibold tabular-nums transition-colors duration-[120ms] focus:outline-none sm:h-8',
                                  proj
                                    ? 'border-ct-accent text-ct-accent-text hover:bg-ct-accent-soft'
                                    : 'border-ct-border text-ct-text hover:border-ct-border-strong',
                                )}
                              >
                                {code}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. Timeline per term */}
        <section
          aria-labelledby={timelineHeadingId}
          className="mt-10 border-t border-ct-border pt-10"
        >
          {plan.length === 0 ? (
            <EmptyState
              icon={<BookOpen />}
              title={t.trongTieuDe}
              description={t.trongMoTa}
              action={
                <Button variant="secondary" size="md" onClick={backToAcademy}>
                  {t.chonNganh}
                </Button>
              }
              className="rounded-ct-lg border border-ct-border bg-ct-surface"
            />
          ) : (
            <>
              <h2
                id={timelineHeadingId}
                className="mb-6 font-ct-heading text-ct-h3 font-semibold text-ct-text"
              >
                {t.loTrinhTieuDe}
              </h2>

              <div>
                {plan.map(({ semester, codes }, idx) => {
                  const ph = phaseOf(semester);
                  const nhanTang = t.tang[ph.key] ?? ph.label;
                  const real = [
                    ...new Set([
                      ...codes.filter((c) => !isPlaceholderCode(c)),
                      ...(semester === 6 ? projectCodes : []),
                    ]),
                  ];
                  const isLast = idx === plan.length - 1;

                  return (
                    <article
                      key={semester}
                      className={cn(
                        'grid grid-cols-[24px_minmax(0,1fr)] gap-x-3 sm:gap-x-4',
                        !isLast && 'pb-8',
                      )}
                    >
                      <div className="flex flex-col items-center">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-ct-border-strong"
                        />
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className="-mb-0.5 mt-1.5 w-px flex-1 bg-ct-border"
                          />
                        )}
                      </div>

                      <div className="min-w-0">
                        <header>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-ct-heading text-ct-h4 font-semibold tabular-nums text-ct-text">
                              {t.hocKy(semester)}
                            </h3>
                            <Badge tone="neutral">{nhanTang}</Badge>
                          </div>
                          <p className="mt-1 text-ct-sm text-ct-text-3">{ph.desc}</p>
                        </header>

                        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                          {real.map((code) => {
                            const c = coursesByCode.get(code.trim().toUpperCase());
                            const name = c
                              ? pickLang(c.title, nn)
                              : (subjectName(code) ?? code);
                            const proj = isProject(code);
                            return (
                              <TheMonSoDoV2
                                key={code}
                                code={code}
                                name={name}
                                hasCourse={Boolean(c)}
                                isProj={proj}
                                t={t}
                                onSelect={onSelectMon}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>
        {cuoiTrang}
      </div>

      {/* 5. Subject details dialog (bottom sheet on phones, right sheet on sm+) */}
      {veSheet && chiTietCache && (
        <div className="fixed inset-0 z-[120]">
          <button
            type="button"
            tabIndex={-1}
            aria-label={t.dongChiTiet}
            onClick={dongSheet}
            className={cn(
              s.manChe,
              sheetHien && s.manCheMo,
              'absolute inset-0 bg-ct-overlay',
            )}
          />

          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={sheetTitleId}
            className={cn(
              s.nganChiTiet,
              sheetHien && s.nganChiTietMo,
              'fixed inset-x-0 bottom-0 flex max-h-[85vh] w-full flex-col rounded-t-ct-xl border-t border-ct-border bg-ct-surface shadow-ct-3 sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:max-w-md sm:rounded-none sm:border-l sm:border-t-0',
            )}
          >
            <div className="flex items-start justify-between gap-3 border-b border-ct-border px-5 py-4">
              <div className="min-w-0">
                <p className="text-ct-caption tabular-nums text-ct-text-3">{sheetCaption}</p>
                <h2
                  id={sheetTitleId}
                  className="mt-1 font-ct-heading text-ct-h3 font-semibold text-ct-text"
                >
                  {chiTietCache.name}
                </h2>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                aria-label={t.dongChiTiet}
                onClick={dongSheet}
                className="ct-anim ct-focus inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-ct-sm text-ct-text-2 transition-colors duration-[120ms] hover:bg-ct-surface-2 hover:text-ct-text focus:outline-none"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5">
              <div>
                <h3 className="text-ct-sm font-semibold text-ct-text">{t.dongGopNghe}</h3>
                <p className="mt-1.5 text-ct-sm text-ct-text-2">{chiTietCache.hint}</p>
              </div>

              {chiTietCache.course?.shortDescription && (
                <div>
                  <h3 className="text-ct-sm font-semibold text-ct-text">{t.monHocVeGi}</h3>
                  <p className="mt-1.5 text-ct-sm text-ct-text-2">
                    {pickLang(chiTietCache.course.shortDescription, nn)}
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-ct-border px-5 py-4">
              {chiTietCache.course ? (
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  href={`/courses/${chiTietCache.course.slug}`}
                  rightIcon={<ArrowRight size={16} />}
                >
                  {t.vaoHocMonNay}
                </Button>
              ) : (
                <p className="rounded-ct-md border border-ct-border bg-ct-surface-2 px-4 py-3 text-center text-ct-sm text-ct-text-3">
                  {t.chuaDungBai}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
