'use client';

import { useId, useMemo, type ReactNode, type RefObject } from 'react';
import {
  Bar,
  BarChart,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CatFaculty, CatMajor } from '@/data/academyCatalog';
import { useTranslation } from '@/context/LocaleContext';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { cn } from '@/lib/utils';
import {
  CHU_TU_VAN_V2,
  type AdvisorSpecV2,
  type ChatMsgV2,
  type MarketV2,
  type NgonNguTuVan,
  type QGroupV2,
} from './chuTuVanV2';
import { KhungChatV2 } from './KhungChatV2';
import { TheNganhV2 } from './TheNganhV2';
import s from './tuVanV2.module.css';

export interface TuVanNganhV2Props {
  faculty: CatFaculty | undefined;
  major: CatMajor | undefined;
  facultyId: string | null;
  majorId: string | null;
  catalog: { specs: AdvisorSpecV2[]; questions: QGroupV2[] } | null;
  specs: AdvisorSpecV2[];
  hasSpecData: boolean;
  faq: { text: string; askCount: number }[];
  market: MarketV2;
  setMarket: (m: MarketV2) => void;
  semester: number;
  setSemester: (s: number) => void;
  completedCourses: string[];
  chartData: { name: string; 'Nhu cầu': number; 'Lương': number }[];
  messages: ChatMsgV2[];
  input: string;
  setInput: (v: string) => void;
  busy: boolean;
  ask: (question: string) => Promise<void>;
  backToChoose: () => void;
  scrollRef: RefObject<HTMLDivElement>;
  chatRef: RefObject<HTMLDivElement>;
  isAuthenticated: boolean;
  thaoLuan: ReactNode;
}

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export default function TuVanNganhV2({
  faculty,
  major,
  catalog,
  specs,
  hasSpecData,
  faq,
  market,
  setMarket,
  semester,
  setSemester,
  completedCourses,
  chartData,
  messages,
  input,
  setInput,
  busy,
  ask,
  backToChoose,
  scrollRef,
  chatRef,
  isAuthenticated,
  thaoLuan,
}: TuVanNganhV2Props) {
  const { locale } = useTranslation();
  const nn: NgonNguTuVan = locale === 'en' ? 'en' : 'vi';
  const en = nn === 'en';
  const t = CHU_TU_VAN_V2[nn];

  const semLabelId = useId();
  const compareHeadingId = useId();
  const faqHeadingId = useId();

  const facName = faculty ? (en ? faculty.name : faculty.nameVi) : '';
  const majName = major ? (en ? major.name : major.nameVi) : '';

  const metaLine = useMemo(() => {
    const left = [facName, majName].filter(Boolean).join(' · ');
    const right = specs.length > 0 ? t.soNganhHep(specs.length) : '';
    if (left && right) return `${left} — ${right}`;
    return left || right;
  }, [facName, majName, specs.length, t]);

  const marketTabs = useMemo(
    () =>
      [
        { id: 'vietnam' as const, label: t.vietNam },
        { id: 'global' as const, label: t.toanCau },
      ] as const,
    [t],
  );

  return (
    <div className="min-h-screen bg-ct-canvas pb-20 pt-20 text-ct-text sm:pt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 1. Header */}
        <header>
          <Button
            variant="ghost"
            size="sm"
            onClick={backToChoose}
            className="-ml-3 mb-1.5 min-h-10 sm:hidden"
          >
            {t.quayLaiChonNganh}
          </Button>

          <nav
            aria-label={t.breadcrumbNhan}
            className="mb-1.5 hidden text-ct-xs text-ct-text-3 sm:block"
          >
            <ol className="flex items-center gap-1.5">
              <li>
                <button
                  type="button"
                  onClick={backToChoose}
                  className="ct-anim ct-focus rounded-ct-xs transition-colors duration-[120ms] hover:text-ct-text focus:outline-none max-lg:-my-2.5 max-lg:inline-flex max-lg:min-h-10 max-lg:items-center"
                >
                  {t.fptuAcademy}
                </button>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-ct-text-2">
                {t.duongDan}
              </li>
            </ol>
          </nav>

          <h1 className="font-ct-heading text-ct-h1 font-semibold text-ct-text [text-wrap:balance]">
            {t.tieuDe}
          </h1>

          {metaLine && (
            <p className="mt-2 text-ct-sm tabular-nums text-ct-text-2 sm:mt-3">{metaLine}</p>
          )}
        </header>

        {/* Main responsive grid:
            Phones (< lg): chat (1) → semester (2) → comparison (3) → FAQ (4) → discussion (5)
            Desktop (lg+): semester row full-width (1) → comparison left (2) + sticky chat right (3) → FAQ (4) → discussion (5) */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
          {/* 2. Semester row */}
          <div className="order-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 lg:order-1 lg:col-span-2">
            <span id={semLabelId} className="text-ct-sm text-ct-text-2">
              {t.banDangHocKyMay}
            </span>

            <div
              role="group"
              aria-labelledby={semLabelId}
              className={cn(
                s.anThanhCuon,
                'inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-ct-md bg-ct-surface-2 p-0.5',
              )}
            >
              {SEMESTERS.map((k) => {
                const active = semester === k;
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={active}
                    aria-label={t.kyThu(k)}
                    onClick={() => setSemester(active ? 0 : k)}
                    className={cn(
                      'ct-anim ct-focus inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-ct-sm text-ct-sm tabular-nums transition-colors duration-[120ms] focus:outline-none sm:h-8 sm:w-9',
                      active
                        ? 'bg-ct-surface font-semibold text-ct-text shadow-ct-1'
                        : 'font-medium text-ct-text-2 hover:text-ct-text',
                    )}
                  >
                    {k}
                  </button>
                );
              })}
            </div>

            {semester > 0 && completedCourses.length > 0 && (
              <span className="text-ct-xs tabular-nums text-ct-text-3">
                {t.daHocMon(completedCourses.length)}
              </span>
            )}
          </div>

          {/* 3a. Left column: comparison */}
          <div className="order-3 min-w-0 space-y-6 lg:order-2">
            {!hasSpecData ? (
              <div className="rounded-ct-lg border border-ct-border bg-ct-info-bg p-4 text-ct-sm text-ct-text-2">
                <p className="font-semibold text-ct-text">{t.chuaCoDuLieuTieuDe}</p>
                <p className="mt-1">{t.chuaCoDuLieuMoTa(facName || undefined)}</p>
              </div>
            ) : (
              <>
                <section
                  aria-labelledby={compareHeadingId}
                  className="rounded-ct-lg border border-ct-border bg-ct-surface p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2
                      id={compareHeadingId}
                      className="font-ct-heading text-ct-h3 font-semibold text-ct-text"
                    >
                      {t.soSanhDanhGia}
                    </h2>
                    <Tabs
                      items={marketTabs}
                      value={market}
                      onChange={setMarket}
                      size="md"
                      ariaLabel={t.thiTruongNhan}
                      className="max-sm:[&>[role=tab]]:min-h-10"
                    />
                  </div>

                  <p className="mt-1.5 text-ct-xs text-ct-text-3">{t.thangDinhTinh(market)}</p>

                  <div className="mt-4 h-64 w-full min-w-0 overflow-hidden">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chartData}
                        margin={{ top: 18, right: 8, left: -16, bottom: 0 }}
                      >
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 12, fill: 'var(--c-text-2)' }}
                          interval={0}
                          angle={-18}
                          textAnchor="end"
                          height={60}
                          stroke="var(--c-border)"
                        />
                        <YAxis
                          domain={[0, 5]}
                          ticks={[0, 1, 2, 3, 4, 5]}
                          tick={{ fontSize: 12, fill: 'var(--c-text-2)' }}
                          stroke="var(--c-border)"
                        />
                        <Tooltip
                          cursor={{ fill: 'var(--c-surface-2)' }}
                          contentStyle={{
                            background: 'var(--c-surface)',
                            border: '1px solid var(--c-border)',
                            color: 'var(--c-text)',
                            borderRadius: 8,
                            fontSize: 13,
                          }}
                          labelStyle={{ color: 'var(--c-text)', fontWeight: 600 }}
                          itemStyle={{ color: 'var(--c-text-2)' }}
                        />
                        <Bar
                          dataKey="Nhu cầu"
                          name={t.nhuCauTuyen}
                          fill="var(--c-accent)"
                          radius={[4, 4, 0, 0]}
                        >
                          <LabelList
                            dataKey="Nhu cầu"
                            position="top"
                            fontSize={12}
                            fill="var(--c-text-2)"
                          />
                        </Bar>
                        <Bar
                          dataKey="Lương"
                          name={t.matBangLuong}
                          fill="var(--c-text-3)"
                          radius={[4, 4, 0, 0]}
                        >
                          <LabelList
                            dataKey="Lương"
                            position="top"
                            fontSize={12}
                            fill="var(--c-text-2)"
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-center gap-5 border-t border-ct-border pt-3 text-ct-xs text-ct-text-2">
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-sm bg-ct-accent"
                      />
                      <span>{t.nhuCauTuyen}</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-sm bg-ct-text-3"
                      />
                      <span>{t.matBangLuong}</span>
                    </span>
                  </div>
                </section>

                <div className="grid gap-5 xl:grid-cols-2">
                  {specs.map((spec) => (
                    <TheNganhV2 key={spec.key} spec={spec} market={market} t={t} />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* 3b. Right column: sticky CuongMini chat (first on phones) */}
          <div ref={chatRef} className="order-1 min-w-0 lg:order-3 lg:sticky lg:top-24">
            <KhungChatV2
              questions={catalog?.questions ?? []}
              messages={messages}
              input={input}
              setInput={setInput}
              busy={busy}
              ask={ask}
              scrollRef={scrollRef}
              isAuthenticated={isAuthenticated}
              t={t}
            />
          </div>

          {/* 3c. FAQ */}
          {faq.length > 0 && (
            <section
              aria-labelledby={faqHeadingId}
              className="order-4 min-w-0 border-t border-ct-border pt-10 lg:order-4 lg:col-span-2"
            >
              <h2
                id={faqHeadingId}
                className="font-ct-heading text-ct-h3 font-semibold text-ct-text"
              >
                {t.cauHoiThuongGap}
              </h2>
              <p className="mt-1 text-ct-sm text-ct-text-3">{t.cauHoiThuongGapMoTa}</p>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {faq.map((f) => (
                  <button
                    key={f.text}
                    type="button"
                    onClick={() => void ask(f.text)}
                    disabled={busy}
                    className="ct-anim ct-focus min-h-10 w-full rounded-ct-md border border-ct-border bg-ct-surface px-3.5 py-2.5 text-left text-ct-sm text-ct-text-2 transition-colors duration-[120ms] hover:border-ct-border-strong hover:text-ct-text focus:outline-none disabled:opacity-50"
                  >
                    <span>{f.text}</span>
                    {f.askCount > 1 && (
                      <span className="ml-2 text-ct-xs tabular-nums text-ct-text-3">
                        · {t.luotHoi(f.askCount)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 4. Discussion (re-coloured via CSS bridge; DiscussionSection renders its own h2) */}
          {thaoLuan && (
            <section
              className={cn(
                s.cauNoiThaoLuan,
                'order-5 min-w-0 border-t border-ct-border pt-10 lg:order-5 lg:col-span-2',
              )}
            >
              {thaoLuan}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
