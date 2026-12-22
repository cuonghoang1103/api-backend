'use client';

import { Fragment, useCallback, useEffect, useId, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Route, Search, X } from 'lucide-react';
import type { RoadmapListItemT } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Tabs, type TabItem } from '@/components/ui/Tabs';
import { cn } from '@/lib/utils';
import {
  CHU_DANH_SACH_V2,
  dinhSo,
  type BoChuDanhSachV2,
  type Lang,
  type LoaiLoTrinh,
} from './chuDanhSachV2';
import { chiaNhom, goiYBatDau, khopTim, nhomTuUrl, theoNgonNgu } from './nhomLoTrinhV2';
import { MucDangHocLoTrinhV2, TheLoTrinhV2 } from './TheLoTrinhV2';
import ToanCanh from '../so-do/ToanCanh';

const LUOI_THE = 'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4';

export interface TrangLoTrinhV2Props {
  lang: Lang;
  loading: boolean;
  role: RoadmapListItemT[];
  skill: RoadmapListItemT[];
}

function docLoaiTuUrl(): LoaiLoTrinh {
  return typeof window === 'undefined' ? 'all' : nhomTuUrl(window.location.search);
}

function ghiLoaiLenUrl(loai: LoaiLoTrinh) {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  params.delete('loai');
  if (loai === 'all') params.delete('nhom');
  else params.set('nhom', loai);
  const qs = params.toString();
  const next = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  window.history.replaceState(window.history.state, '', next);
}

export default function TrangLoTrinhV2({
  lang,
  loading,
  role,
  skill,
}: TrangLoTrinhV2Props) {
  const c = CHU_DANH_SACH_V2[lang];
  const searchId = useId();

  const [tab, setTab] = useState<LoaiLoTrinh>('all');
  const [tim, setTim] = useState('');

  useEffect(() => {
    setTab(docLoaiTuUrl());
    const onPopState = () => setTab(docLoaiTuUrl());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const chonTab = useCallback((next: LoaiLoTrinh) => {
    setTab(next);
    ghiLoaiLenUrl(next);
  }, []);

  const all = useMemo(() => [...role, ...skill].map((r) => theoNgonNgu(r, lang)), [role, skill, lang]);

  const thongKeTong = useMemo(
    () => ({
      loTrinh: all.length,
      buoc: all.reduce((sum, r) => sum + r.nodeCount, 0),
      coBai: all.reduce((sum, r) => sum + r.linkedCount, 0),
    }),
    [all],
  );

  const dangHoc = useMemo(
    () =>
      all
        .filter((r) => r.nodeCount > 0 && r.doneCount > 0 && r.doneCount < r.nodeCount)
        .sort(
          (a, b) =>
            b.doneCount / b.nodeCount - a.doneCount / a.nodeCount ||
            b.doneCount - a.doneCount,
        )
        .slice(0, 3),
    [all],
  );

  const timGon = tim.trim();
  const coTim = timGon.length > 0;

  const nhomTatCa = useMemo(() => chiaNhom(all), [all]);
  const nhomHienThi = useMemo(
    () => chiaNhom(all.filter((r) => khopTim(r, timGon))).filter((n) => tab === 'all' || n.id === tab),
    [all, timGon, tab],
  );
  const tongKhop = nhomHienThi.reduce((a, n) => a + n.items.length, 0);
  const goiY = useMemo(() => goiYBatDau(all), [all]);

  const tabItems = useMemo<readonly TabItem<LoaiLoTrinh>[]>(
    () => [
      { id: 'all', label: c.tabTatCa, count: all.length },
      ...nhomTatCa.map((n) => ({ id: n.id, label: c.nhom[n.id].tab, count: n.items.length })),
    ],
    [c, all.length, nhomTatCa],
  );

  return (
    <div className="min-h-screen bg-ct-canvas pb-20 pt-20 text-ct-text sm:pt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <DauTrangLoTrinhV2
          loading={loading}
          thongKeTong={thongKeTong}
          lang={lang}
          c={c}
        />

        {!loading && dangHoc.length > 0 ? (
          <section aria-labelledby="roadmap-dang-hoc" className="mt-8">
            <h2
              id="roadmap-dang-hoc"
              className="font-ct-heading text-ct-h3 font-semibold text-ct-text"
            >
              {c.dangHoc}
            </h2>
            <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {dangHoc.map((r, idx) => (
                <MucDangHocLoTrinhV2 key={r.slug} r={r} c={c} laChinh={idx === 0} />
              ))}
            </ul>
          </section>
        ) : null}

        <ToanCanh ds={all} loading={loading} lang={lang} />

        {loading ? (
          <KhungChoLoTrinhV2 c={c} />
        ) : all.length === 0 ? (
          <main className="mt-8">
            <EmptyState
              icon={<Route />}
              title={c.trongDanhSach}
              className="rounded-ct-lg border border-ct-border bg-ct-surface"
            />
          </main>
        ) : (
          <>
            {goiY.length > 0 && !coTim && tab === 'all' ? (
              <section aria-labelledby="roadmap-bat-dau" className="mt-8">
                <h2 id="roadmap-bat-dau" className="font-ct-heading text-ct-h3 font-semibold text-ct-text">
                  {c.batDauTuDau}
                </h2>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
                  {goiY.map(({ id, r }) => (
                    <li key={id} className="min-w-0">
                      <Link
                        href={`/roadmap/${r.slug}`}
                        className="group ct-anim ct-focus flex h-full min-h-16 flex-col justify-between gap-2 rounded-ct-lg border border-ct-border bg-ct-surface px-3.5 py-3 transition-[border-color,box-shadow] duration-[120ms] ease-ct hover:border-ct-border-strong hover:shadow-ct-1"
                      >
                        <span className="text-ct-sm text-ct-text-2">{c.goiY[id].hoi}</span>
                        <span className="inline-flex items-start gap-1.5 text-ct-sm font-semibold text-ct-accent-text">
                          <span className="min-w-0">{r.title}</span>
                          <ArrowRight size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <div className="mt-6 flex flex-col gap-2.5 sm:mt-8 lg:flex-row lg:items-center lg:justify-between lg:gap-3">
              <div className="relative min-w-0 flex-1 sm:max-w-md lg:min-w-[220px]">
                <label htmlFor={searchId} className="sr-only">
                  {c.timKiemNhan}
                </label>
                <Search
                  size={16}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ct-text-3"
                />
                <input
                  id={searchId}
                  type="search"
                  value={tim}
                  onChange={(e) => setTim(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && tim) {
                      e.preventDefault();
                      setTim('');
                    }
                  }}
                  placeholder={c.timKiemGoiY}
                  className="ct-anim ct-focus h-10 w-full rounded-ct-sm border border-ct-border bg-ct-surface pl-9 pr-9 text-ct-sm text-ct-text transition-colors duration-[120ms] placeholder:text-ct-text-3 hover:border-ct-border-strong focus:border-ct-accent [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
                />
                {tim ? (
                  <button
                    type="button"
                    onClick={() => setTim('')}
                    aria-label={c.xoaTimKiem}
                    className="ct-anim ct-focus absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-ct-xs text-ct-text-3 transition-colors duration-[120ms] hover:bg-ct-surface-2 hover:text-ct-text max-lg:right-0 max-lg:h-10 max-lg:w-10"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
              <Tabs
                items={tabItems}
                value={tab}
                onChange={chonTab}
                size="md"
                ariaLabel={c.nhomTabAria}
                className="w-max max-lg:p-0.5 [&>[role=tab]]:shrink-0 max-lg:[&>[role=tab]]:h-10"
              />
              </div>
            </div>

            <p
              aria-live="polite"
              className={cn(
                'text-ct-xs tabular-nums text-ct-text-3',
                coTim ? 'mt-3' : 'sr-only',
              )}
            >
              {coTim ? c.ketQuaKhop(tongKhop) : ''}
            </p>

            <main className={coTim ? 'mt-4 sm:mt-6' : 'mt-6 sm:mt-8'}>
              {tongKhop === 0 ? (
                <EmptyState
                  icon={<Search />}
                  title={coTim ? c.khongKhop(timGon) : c.trongDanhSach}
                  action={
                    coTim ? (
                      <Button variant="secondary" size="md" onClick={() => setTim('')}>
                        {c.xoaTimKiem}
                      </Button>
                    ) : undefined
                  }
                  className="rounded-ct-lg border border-ct-border bg-ct-surface"
                />
              ) : (
                <div className="space-y-10 sm:space-y-12">
                  {nhomHienThi.map((nhom) => (
                    <section key={nhom.id} aria-labelledby={`muc-lo-trinh-${nhom.id}`}>
                      <div className="mb-4">
                        <h2
                          id={`muc-lo-trinh-${nhom.id}`}
                          className="font-ct-heading text-ct-h2 font-semibold text-ct-text"
                        >
                          {c.nhom[nhom.id].ten}{' '}
                          <span className="font-normal tabular-nums text-ct-text-3">
                            · {dinhSo(nhom.items.length, lang)}
                          </span>
                        </h2>
                        <p className="mt-1 text-ct-sm text-ct-text-2">{c.nhom[nhom.id].phu}</p>
                      </div>

                      <ul className={LUOI_THE}>
                        {nhom.items.map((r) => (
                          <TheLoTrinhV2 key={r.slug} r={r} c={c} />
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              )}
            </main>
          </>
        )}
      </div>
    </div>
  );
}

function DauTrangLoTrinhV2({
  loading,
  thongKeTong,
  lang,
  c,
}: {
  loading: boolean;
  thongKeTong: { loTrinh: number; buoc: number; coBai: number };
  lang: Lang;
  c: BoChuDanhSachV2;
}) {
  const thongKe: Array<[string, string]> = [
    [dinhSo(thongKeTong.loTrinh, lang), c.thongKeLoTrinh(thongKeTong.loTrinh)],
    [dinhSo(thongKeTong.buoc, lang), c.thongKeBuoc(thongKeTong.buoc)],
    [dinhSo(thongKeTong.coBai, lang), c.thongKeCoBai(thongKeTong.coBai)],
  ];

  return (
    <header>
      <nav
        aria-label={c.dieuHuongDuongDan}
        className="mb-1.5 hidden text-ct-xs text-ct-text-3 sm:block"
      >
        <ol className="flex items-center gap-1.5">
          <li>
            <Link
              href="/"
              className="ct-anim ct-focus rounded-ct-xs transition-colors duration-[120ms] hover:text-ct-text max-lg:inline-flex max-lg:min-h-10 max-lg:-my-2.5 max-lg:items-center"
            >
              {c.trangChu}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ct-text-2">
            {c.loTrinh}
          </li>
        </ol>
      </nav>

      <h1 className="font-ct-heading text-ct-h1 font-semibold text-ct-text [text-wrap:balance]">
        {c.tieuDe}
      </h1>

      <p className="mt-2 max-w-[70ch] text-ct-body-lg text-ct-text-2 sm:mt-3">{c.loiDan}</p>

      {loading ? (
        <div
          aria-hidden="true"
          className="mt-2.5 h-5 w-72 max-w-full rounded-ct-xs bg-ct-surface-2 motion-safe:animate-pulse sm:mt-4"
        />
      ) : thongKeTong.loTrinh > 0 ? (
        <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-sm tabular-nums text-ct-text-2 sm:mt-4">
          {thongKe.map(([gt, nhan], idx) => (
            <Fragment key={nhan}>
              {idx > 0 ? (
                <span aria-hidden="true" className="text-ct-text-3">
                  ·
                </span>
              ) : null}
              <span>
                <strong className="font-semibold text-ct-text">{gt}</strong> {nhan}
              </span>
            </Fragment>
          ))}
        </p>
      ) : null}

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-ct-sm sm:mt-4">
        <Button
          variant="link"
          size="sm"
          href="/courses"
          rightIcon={<ArrowRight size={15} />}
          className="gap-1 font-medium max-lg:min-h-10 max-lg:-my-2"
        >
          {c.linkKhoaHoc}
        </Button>
        <span aria-hidden="true" className="text-ct-text-3">
          ·
        </span>
        <Button
          variant="link"
          size="sm"
          href="/academy"
          rightIcon={<ArrowRight size={15} />}
          className="gap-1 font-medium max-lg:min-h-10 max-lg:-my-2"
        >
          {c.linkAcademy}
        </Button>
      </div>
    </header>
  );
}

function KhungChoLoTrinhV2({ c }: { c: BoChuDanhSachV2 }) {
  return (
    <main aria-busy="true" aria-live="polite" className="mt-6 sm:mt-8">
      <p className="sr-only">{c.dangTai}</p>

      <div
        aria-hidden="true"
        className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
      >
        <div className="h-10 w-full rounded-ct-sm bg-ct-surface-2 motion-safe:animate-pulse sm:max-w-md" />
        <div className="h-10 w-full rounded-ct-md bg-ct-surface-2 motion-safe:animate-pulse sm:w-72" />
      </div>

      <div aria-hidden="true" className="mt-6 mb-4 space-y-2 sm:mt-8">
        <div className="h-7 w-44 rounded-ct-sm bg-ct-surface-2 motion-safe:animate-pulse" />
        <div className="h-4 w-56 rounded-ct-xs bg-ct-surface-2 motion-safe:animate-pulse" />
      </div>

      <div aria-hidden="true" className={LUOI_THE}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="grid min-h-16 grid-cols-[36px_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 rounded-ct-lg border border-ct-border bg-ct-surface px-3.5 py-3 sm:min-h-0 sm:grid-cols-[40px_minmax(0,1fr)] sm:items-start sm:gap-y-0 sm:p-4"
          >
            <div className="row-span-2 h-9 w-9 rounded-ct-md bg-ct-surface-2 motion-safe:animate-pulse sm:row-span-1 sm:h-10 sm:w-10" />
            <div className="col-start-2 h-5 w-3/4 self-center rounded-ct-xs bg-ct-surface-2 motion-safe:animate-pulse" />
            <div className="hidden space-y-2 pt-3 sm:col-span-2 sm:block">
              <div className="h-3.5 w-full rounded-ct-xs bg-ct-surface-2 motion-safe:animate-pulse" />
              <div className="h-3.5 w-4/5 rounded-ct-xs bg-ct-surface-2 motion-safe:animate-pulse" />
            </div>
            <div className="col-start-2 h-3.5 w-2/3 rounded-ct-xs bg-ct-surface-2 motion-safe:animate-pulse sm:col-span-2 sm:mt-4" />
          </div>
        ))}
      </div>
    </main>
  );
}
