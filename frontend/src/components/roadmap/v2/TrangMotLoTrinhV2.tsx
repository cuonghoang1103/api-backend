'use client';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  GraduationCap,
  Route,
  Search,
  X,
} from 'lucide-react';
import type { RoadmapDetailT, RoadmapNodeT, RoadmapStageT } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import HuyHieuDu100 from '@/components/ui/HuyHieuDu100';
import { Tabs, type TabItem } from '@/components/ui/Tabs';
import { cn } from '@/lib/utils';
import { useNguCanhTrang } from '@/store/nguCanhTrangStore';
import { roadmapIcon } from '../icons';
import { demTienDo, khoiHoc, type Lang, type Strings } from '../roadmapUi';
import BangBuocV2, { type BuocDangMoV2 } from './BangBuocV2';
import ChangLoTrinhV2 from './ChangLoTrinhV2';
import {
  CHU_MOT_LO_TRINH_V2,
  boDau,
  dinhSo,
  trangThaiChang,
  type BoChuMotLoTrinhV2,
  type KhoaPhuItem,
  type LocBuoc,
} from './chuMotLoTrinhV2';
import s from './motLoTrinhV2.module.css';

export interface TrangMotLoTrinhV2Props {
  slug: string;
  lang: Lang;
  s: Strings;
  loading: boolean;
  data: RoadmapDetailT | null;
  done: Set<number>;
  toggling: boolean;
  toggleDone: (nodeId: number) => void | Promise<void>;
  activeId: number | null;
  setActiveId: Dispatch<SetStateAction<number | null>>;
  isAuthenticated: boolean;
  currentId: number | null;
  khoaPhu: KhoaPhuItem[];
}

function KhungChoLoTrinhV2({ c }: { c: BoChuMotLoTrinhV2 }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">{c.dangTai}</span>

      {/* Header skeleton */}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 shrink-0 animate-pulse rounded-ct-lg bg-ct-surface-2 motion-reduce:animate-none" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3.5 w-28 animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
            <div className="h-8 w-64 max-w-full animate-pulse rounded-ct-sm bg-ct-surface-2 sm:w-80 motion-reduce:animate-none" />
          </div>
        </div>
        <div className="max-w-2xl space-y-2">
          <div className="h-4 w-full animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
          <div className="h-4 w-4/5 animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
        </div>
        <div className="h-4 w-60 max-w-full animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
        <div className="max-w-[560px] space-y-2 pt-1">
          <div className="flex justify-between">
            <div className="h-3.5 w-16 animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
            <div className="h-3.5 w-28 animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
          </div>
          <div className="h-2 w-full animate-pulse rounded-full bg-ct-surface-2 motion-reduce:animate-none" />
        </div>
        <div className="h-12 w-44 animate-pulse rounded-ct-md bg-ct-surface-2 motion-reduce:animate-none" />
      </div>

      {/* Two-column body skeleton: TOC + 3 stage blocks with 4 rows each */}
      <div className="mt-10 border-t border-ct-border pt-8 lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-10">
        <div className="hidden space-y-1.5 lg:block">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-9 w-full animate-pulse rounded-ct-sm bg-ct-surface-2 motion-reduce:animate-none"
            />
          ))}
        </div>

        <div className="min-w-0 space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="h-10 flex-1 animate-pulse rounded-ct-sm bg-ct-surface-2 motion-reduce:animate-none" />
            <div className="h-10 w-72 max-w-full animate-pulse rounded-ct-md bg-ct-surface-2 motion-reduce:animate-none" />
          </div>

          {Array.from({ length: 3 }).map((_, stIdx) => (
            <div key={stIdx} className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-ct-surface-2 motion-reduce:animate-none" />
                <div className="h-6 w-48 max-w-full animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
              </div>
              <div className="space-y-2 pl-1">
                {Array.from({ length: 4 }).map((__, rowIdx) => (
                  <div key={rowIdx} className="flex min-h-[56px] items-center gap-3">
                    <div className="mx-2 h-[22px] w-[22px] shrink-0 animate-pulse rounded-full bg-ct-surface-2 motion-reduce:animate-none" />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="h-4 w-3/5 animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
                      <div className="h-3 w-2/5 animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TrangMotLoTrinhV2({
  slug,
  lang,
  s: oldStrings,
  loading,
  data,
  done,
  toggling,
  toggleDone,
  activeId,
  setActiveId,
  isAuthenticated,
  currentId,
  khoaPhu,
}: TrangMotLoTrinhV2Props) {
  const c = CHU_MOT_LO_TRINH_V2[lang];

  const searchInputId = useId();
  const khoaPhuHeadingId = useId();
  const khoaPhuListId = useId();

  const triggerRef = useRef<HTMLElement | null>(null);
  const headerCtaRef = useRef<HTMLButtonElement | null>(null);
  const ioRef = useRef<IntersectionObserver | null>(null);

  const [tim, setTim] = useState('');
  const [loc, setLoc] = useState<LocBuoc>('all');
  const [dong, setDong] = useState<Set<number>>(new Set());
  const [moRong, setMoRong] = useState<Set<number>>(new Set());
  const [moKhoaPhu, setMoKhoaPhu] = useState(false);
  const [changDangXem, setChangDangXem] = useState<number | null>(null);

  useEffect(() => {
    setTim('');
    setLoc('all');
    setDong(new Set());
    setMoRong(new Set());
    setMoKhoaPhu(false);
    setChangDangXem(null);
  }, [slug]);

  const flat = useMemo(
    () => (data?.stages ?? []).flatMap((st) => st.nodes.map((n) => ({ n, st }))),
    [data],
  );

  const viTri = useMemo(() => new Map(flat.map((x, idx) => [x.n.id, idx])), [flat]);

  const { xong: doneCount, tong, khoaXong } = useMemo(() => demTienDo(flat.map((x) => x.n), done), [flat, done]);

  const total = data?.total ?? tong;
  const pct = total > 0 ? Math.min(100, Math.round((doneCount / total) * 100)) : 0;

  const linked = useMemo(
    () => demTienDo(flat.filter((x) => (x.n.lessons?.length ?? 0) > 0).map((x) => x.n), new Set()).tong,
    [flat],
  );

  const khoaTim = useMemo(() => boDau(tim.trim()), [tim]);

  const chang = useMemo<RoadmapStageT[]>(() => {
    if (!data) return [];
    const khop = (n: RoadmapNodeT) => {
      if (
        khoaTim &&
        !boDau(`${n.title} ${n.subtitle ?? ''} ${n.description ?? ''}`).includes(khoaTim)
      ) {
        return false;
      }
      if (loc === 'todo' && khoiHoc(n, khoaXong)) return false;
      if (loc === 'linked' && (n.lessons?.length ?? 0) === 0) return false;
      if (loc === 'core' && n.kind !== 'primary') return false;
      return true;
    };
    if (!khoaTim && loc === 'all') return data.stages;
    return data.stages
      .map((st) => ({ ...st, nodes: st.nodes.filter(khop) }))
      .filter((st) => st.nodes.length > 0);
  }, [data, khoaTim, loc, khoaXong]);

  const dangLoc = Boolean(khoaTim) || loc !== 'all';

  const soKhop = useMemo(
    () => chang.reduce((acc, st) => acc + st.nodes.length, 0),
    [chang],
  );

  const gocTheoStage = useMemo(
    () => new Map((data?.stages ?? []).map((st) => [st.stage, st.nodes])),
    [data],
  );

  const trangThaiTheoStage = useMemo(
    () =>
      new Map(
        (data?.stages ?? []).map((st) => [
          st.stage,
          trangThaiChang(st.nodes, done, currentId),
        ]),
      ),
    [data, done, currentId],
  );

  const tabItems = useMemo<readonly TabItem<LocBuoc>[]>(
    () => [
      { id: 'all', label: c.locTatCa },
      { id: 'todo', label: c.locChuaXong },
      { id: 'linked', label: c.locCoBaiHoc },
      { id: 'core', label: c.locBuocChinh },
    ],
    [c],
  );

  // Highlight currently visible stage in desktop sticky TOC.
  useEffect(() => {
    if (!data || loading) return undefined;
    ioRef.current?.disconnect();
    const io = new IntersectionObserver(
      (entries) => {
        const thay = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (thay) {
          const stageNum = Number((thay.target as HTMLElement).dataset.stage);
          if (Number.isFinite(stageNum)) setChangDangXem(stageNum);
        }
      },
      { rootMargin: '-92px 0px -65% 0px' },
    );
    document.querySelectorAll('[data-stage]').forEach((el) => io.observe(el));
    ioRef.current = io;
    return () => io.disconnect();
  }, [data, chang, loading]);

  const moBuoc = useCallback(
    (nodeId: number, trigger?: HTMLElement | null) => {
      if (trigger) {
        triggerRef.current = trigger;
      }
      setActiveId(nodeId);
    },
    [setActiveId],
  );

  const dongDrawer = useCallback(() => {
    setActiveId(null);
  }, [setActiveId]);

  const chonBuocTrongDrawer = useCallback(
    (nodeId: number) => {
      setActiveId(nodeId);
    },
    [setActiveId],
  );

  const xuLyToggleDone = useCallback(
    (nodeId: number) => {
      void toggleDone(nodeId);
    },
    [toggleDone],
  );

  const daoThuGonChang = useCallback((stageNo: number) => {
    setDong((prev) => {
      const next = new Set(prev);
      if (next.has(stageNo)) next.delete(stageNo);
      else next.add(stageNo);
      return next;
    });
  }, []);

  const moRongChangDai = useCallback((stageNo: number) => {
    setMoRong((prev) => {
      const next = new Set(prev);
      next.add(stageNo);
      return next;
    });
  }, []);

  const thuGonChangDai = useCallback((stageNo: number) => {
    setMoRong((prev) => {
      const next = new Set(prev);
      next.delete(stageNo);
      return next;
    });
  }, []);

  const cuonToiChang = useCallback((stageNo: number) => {
    const el = document.getElementById(`chang-${stageNo}`);
    if (!el) return;
    const giam =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('reduce-motion');
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - 88,
      behavior: giam ? 'auto' : 'smooth',
    });
  }, []);

  const xoaBoLoc = useCallback(() => {
    setTim('');
    setLoc('all');
  }, []);

  const activeIndex = activeId !== null ? (viTri.get(activeId) ?? -1) : -1;
  const activeEntry = activeIndex >= 0 ? flat[activeIndex] : undefined;
  const activeBuoc: BuocDangMoV2 | null = activeEntry
    ? {
        node: activeEntry.n,
        stageLabel: activeEntry.st.stageLabel,
        stageNo: activeEntry.st.stage + 1,
        stepIndex: activeIndex,
        totalSteps: flat.length,
      }
    : null;
  const prevId = activeIndex > 0 ? (flat[activeIndex - 1]?.n.id ?? null) : null;
  const nextId =
    activeIndex >= 0 && activeIndex < flat.length - 1
      ? (flat[activeIndex + 1]?.n.id ?? null)
      : null;

  const currentNode =
    currentId !== null ? flat[viTri.get(currentId) ?? -1]?.n : undefined;
  const firstNode = flat[0]?.n;
  const hoanThanhHet = total > 0 && doneCount >= total;
  const RoadmapIcon = roadmapIcon(data?.icon);
  const khoaPhuHien = moKhoaPhu ? khoaPhu : khoaPhu.slice(0, 4);

  /*
   * NGỮ CẢNH cho CuongMini (22/12/2026, CUONGMINIV22212): tổng quan lộ trình — tên, mô tả, tiến độ, chặng đang cuộn tới,
   * bước học tiếp, các chặng + bước (✓ = đã xong), khoá trên web phủ lộ trình. Khung bước (`BangBuocV2`) đăng ký uuTien 1
   * nên thắng cái này khi đang mở một bước. Bản v1 nằm trong `RoadmapDetail` (tắt khi v2 để khỏi hai đăng ký cùng mức).
   */
  const en = lang === 'en';
  const changXem =
    changDangXem !== null ? data?.stages.find((x) => x.stage === changDangXem) : undefined;
  useNguCanhTrang(
    data
      ? {
          loai: 'roadmap',
          tieuDe: `Roadmap · ${data.title}`,
          muc: ['Roadmap', data.title, ...(changXem ? [changXem.stageLabel] : [])],
          buoc: changXem
            ? `${en ? 'Viewing stage' : 'Đang xem chặng'} ${changXem.stage + 1}: ${changXem.stageLabel}`
            : undefined,
          noiDung: [
            data.description ?? '',
            `${en ? 'Progress' : 'Tiến độ'}: ${doneCount}/${total} (${pct}%)`,
            currentNode ? `${en ? 'Next step to learn' : 'Bước học tiếp'}: ${currentNode.title}` : '',
            ...data.stages.map(
              (st) =>
                `${st.stage + 1}. ${st.stageLabel}: ${st.nodes.map((n) => `${n.title}${done.has(n.id) ? ' ✓' : ''}`).join(', ')}`,
            ),
            khoaPhu.length
              ? `${en ? 'Courses on the site covering this roadmap' : 'Khoá trên web phủ lộ trình này'}: ${khoaPhu.map((k) => k.ten).join(' · ')}`
              : '',
          ]
            .filter(Boolean)
            .join('\n'),
          ngonNguTrang: en ? 'en' : 'vi',
        }
      : null,
  );

  return (
    <div className="min-h-screen bg-ct-canvas pb-20 pt-20 text-ct-text sm:pt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {data && (
          <p className="mb-3 text-ct-sm">
            <a href={`/roadmap/${slug}`} className="ct-focus rounded-ct-xs font-medium text-ct-accent-text underline-offset-4 hover:underline">{c.xemSoDo}</a>
          </p>
        )}
        {/* Mobile back link */}
        <Link
          href="/roadmap"
          className="ct-anim ct-focus -ml-1 mb-3 inline-flex min-h-10 items-center gap-1.5 rounded-ct-xs px-1 text-ct-sm font-medium text-ct-text-2 transition-colors duration-[120ms] hover:text-ct-text sm:hidden"
        >
          <ArrowLeft size={16} aria-hidden="true" className="shrink-0" />
          <span>{c.tatCaLoTrinh}</span>
        </Link>

        {/* Desktop/tablet breadcrumb */}
        <nav
          aria-label={c.breadcrumbNhan}
          className="mb-4 hidden text-ct-xs text-ct-text-3 sm:block"
        >
          <ol className="flex min-w-0 items-center gap-1.5">
            <li className="shrink-0">
              <Link
                href="/"
                className="ct-anim ct-focus rounded-ct-xs transition-colors duration-[120ms] hover:text-ct-text"
              >
                {c.trangChu}
              </Link>
            </li>
            <li aria-hidden="true" className="shrink-0">
              /
            </li>
            <li className="shrink-0">
              <Link
                href="/roadmap"
                className="ct-anim ct-focus rounded-ct-xs transition-colors duration-[120ms] hover:text-ct-text"
              >
                {c.loTrinh}
              </Link>
            </li>
            {data && (
              <>
                <li aria-hidden="true" className="shrink-0">
                  /
                </li>
                <li aria-current="page" className="min-w-0 truncate text-ct-text-2">
                  {data.title}
                </li>
              </>
            )}
          </ol>
        </nav>

        {loading ? (
          <KhungChoLoTrinhV2 c={c} />
        ) : !data ? (
          <EmptyState
            icon={<Route />}
            title={c.khongTimThay}
            action={
              <Button variant="secondary" size="md" href="/roadmap">
                {c.tatCaLoTrinh}
              </Button>
            }
            className="mt-6 rounded-ct-lg border border-ct-border bg-ct-surface"
          />
        ) : (
          <>
            {/* A. Header */}
            <header>
              <div className="flex items-start gap-3.5 sm:items-center sm:gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-ct-lg bg-ct-accent-soft text-ct-accent-text"
                >
                  <RoadmapIcon size={24} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-ct-caption text-ct-text-3">
                    {data.type === 'role' ? c.loaiVaiTro : c.loaiKyNang}
                  </p>
                  <h1 className="mt-0.5 break-words font-ct-heading text-ct-h1 font-semibold text-ct-text [text-wrap:balance]">
                    {data.title}
                  </h1>
                </div>
              </div>

              {data.description && (
                <p className="mt-3 max-w-[68ch] text-ct-body-lg text-ct-text-2">
                  {data.description}
                </p>
              )}

              <p className="mt-4 text-ct-sm tabular-nums text-ct-text-2">
                {[
                  c.thongKeChang(data.stages.length),
                  c.thongKeBuoc(total),
                  linked > 0 ? c.thongKeCoBai(linked) : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>

              {/* Progress block */}
              <div className="mt-5 max-w-[560px]">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-ct-sm font-medium text-ct-text">{c.tienDo}</span>
                  <span className="text-ct-sm tabular-nums text-ct-text-2">
                    {c.tienDoChiTiet(doneCount, total, pct)}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={c.tienDoNhan}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={pct}
                  className="mt-2 h-2 overflow-hidden rounded-full bg-ct-surface-3"
                >
                  <div
                    className={cn(
                      'ct-anim h-full rounded-full transition-[width] duration-[200ms] ease-ct',
                      hoanThanhHet ? 'bg-ct-success' : 'bg-ct-accent',
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Actions row: at most ONE primary button on the entire page */}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2.5">
                {hoanThanhHet ? (
                  <>
                    <Badge tone="success">
                      <Check size={13} aria-hidden="true" />
                      <span>{c.daHoanThanh}</span>
                    </Badge>
                    {firstNode && (
                      <Button
                        ref={headerCtaRef}
                        variant="secondary"
                        size="md"
                        onClick={(e) => moBuoc(firstNode.id, e.currentTarget)}
                      >
                        {c.onLaiTuBuoc1}
                      </Button>
                    )}
                  </>
                ) : currentNode ? (
                  <>
                    <Button
                      ref={headerCtaRef}
                      variant="primary"
                      size="lg"
                      rightIcon={<ArrowRight size={18} />}
                      onClick={(e) => moBuoc(currentNode.id, e.currentTarget)}
                    >
                      {doneCount === 0 ? c.batDauLoTrinh : c.hocTiep}
                    </Button>
                    <p className="min-w-0 max-w-md truncate text-ct-caption text-ct-text-2">
                      {c.buocTiepTheo(currentNode.title)}
                    </p>
                  </>
                ) : null}

                {!isAuthenticated && (
                  <Link
                    href={`/login?callbackUrl=${encodeURIComponent(`/roadmap/${slug}`)}`}
                    className="ct-focus inline-flex min-h-10 items-center rounded-ct-xs text-ct-caption text-ct-accent-text underline-offset-4 hover:underline sm:min-h-0"
                  >
                    {c.dangNhapLuuTienDo}
                  </Link>
                )}
              </div>
            </header>

            {/* B. Courses on CuongThai covering this path */}
            {khoaPhu.length > 0 && (
              <section
                aria-labelledby={khoaPhuHeadingId}
                className="mt-8 border-t border-ct-border pt-6"
              >
                <h2
                  id={khoaPhuHeadingId}
                  className="font-ct-heading text-ct-h3 font-semibold text-ct-text"
                >
                  {c.khoaPhuTieuDe}
                </h2>

                <div
                  id={khoaPhuListId}
                  className="mt-3 grid gap-2 sm:grid-cols-2"
                >
                  {khoaPhuHien.map((k) => {
                    const metaKhoa = [
                      k.academy ? c.academy : '',
                      k.academy && k.ma ? k.ma : '',
                      c.phuBuoc(k.buoc),
                    ]
                      .filter(Boolean)
                      .join(' · ');

                    return (
                      <Link
                        key={k.slug}
                        href={`/courses/${k.slug}`}
                        className="ct-anim ct-focus flex items-center gap-3 rounded-ct-md border border-ct-border bg-ct-surface p-2.5 transition-colors duration-[120ms] hover:bg-ct-surface-2"
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-ct-sm bg-ct-surface-2 px-1.5 text-ct-caption font-semibold tabular-nums text-ct-text-2"
                        >
                          {k.academy && k.ma ? k.ma : <GraduationCap size={18} />}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-1 text-ct-sm font-medium text-ct-text">
                            {k.ten}
                          </span>
                          <span className="block truncate text-ct-caption tabular-nums text-ct-text-3">
                            {metaKhoa}
                          </span>
                        </span>

                        <HuyHieuDu100 slug={k.slug} bien="phang" className="shrink-0" />

                        <ChevronRight
                          size={16}
                          aria-hidden="true"
                          className="shrink-0 text-ct-text-3"
                        />
                      </Link>
                    );
                  })}
                </div>

                {khoaPhu.length > 4 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-expanded={moKhoaPhu}
                    aria-controls={khoaPhuListId}
                    onClick={() => setMoKhoaPhu((v) => !v)}
                    className="mt-2 max-sm:min-h-10"
                  >
                    {moKhoaPhu
                      ? c.khoaPhuThuGon
                      : c.khoaPhuXemThem(khoaPhu.length - 4)}
                  </Button>
                )}
              </section>
            )}

            {/* C. Two-column learning path (desktop sticky TOC + vertical stage rail) */}
            <div className="mt-8 border-t border-ct-border pt-8 lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start lg:gap-10">
              {/* Left sticky TOC (>= 1024px) */}
              <aside className="hidden lg:block">
                <nav
                  aria-label={c.mucLucLoTrinh}
                  className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pr-1 [scrollbar-width:thin]"
                >
                  <ol className="space-y-0.5">
                    {data.stages.map((st) => {
                      const { xong: soXong, tong: tongChang } = demTienDo(st.nodes, done);
                      const trangThai = trangThaiTheoStage.get(st.stage) ?? 'todo';
                      const dangXem = changDangXem === st.stage;

                      return (
                        <li key={st.stage}>
                          <button
                            type="button"
                            aria-current={dangXem ? 'true' : undefined}
                            onClick={() => cuonToiChang(st.stage)}
                            className={cn(
                              'ct-anim ct-focus flex w-full items-start gap-2.5 rounded-ct-sm px-2.5 py-2 text-left transition-colors duration-[120ms] hover:bg-ct-surface-2',
                              dangXem && 'bg-ct-surface-2',
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ct-caption tabular-nums',
                                trangThai === 'done'
                                  ? 'bg-ct-success-bg text-ct-success'
                                  : trangThai === 'current'
                                    ? 'bg-ct-accent text-ct-on-accent'
                                    : 'border border-ct-border-strong text-ct-text-2',
                              )}
                            >
                              {trangThai === 'done' ? (
                                <Check size={13} strokeWidth={2.5} />
                              ) : (
                                dinhSo(st.stage + 1, lang)
                              )}
                            </span>

                            <span
                              className={cn(
                                'min-w-0 flex-1 line-clamp-2 text-ct-sm',
                                dangXem ? 'font-medium text-ct-text' : 'text-ct-text-2',
                              )}
                            >
                              {st.stageLabel}
                            </span>

                            <span className="mt-0.5 shrink-0 text-ct-caption tabular-nums text-ct-text-3">
                              {`${dinhSo(soXong, lang)}/${dinhSo(tongChang, lang)}`}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              </aside>

              {/* Right path column */}
              <div className="min-w-0">
                {/* Non-sticky toolbar: search + Tabs filter */}
                <div className="mb-6">
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative min-w-0 flex-1 sm:max-w-sm">
                      <label htmlFor={searchInputId} className="sr-only">
                        {c.timBuocNhan}
                      </label>
                      <Search
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ct-text-3"
                      />
                      <input
                        id={searchInputId}
                        type="search"
                        value={tim}
                        onChange={(e) => setTim(e.target.value)}
                        placeholder={c.timBuocGoiY(total)}
                        className={cn(
                          s.oTim,
                          'ct-anim h-10 w-full rounded-ct-sm border border-ct-border bg-ct-surface pl-9 pr-10 text-ct-sm text-ct-text transition-colors duration-[120ms] placeholder:text-ct-text-3 hover:border-ct-border-strong focus:border-ct-accent focus:outline-none focus:ring-2 focus:ring-ct-accent-soft',
                        )}
                      />
                      {tim && (
                        <button
                          type="button"
                          onClick={() => setTim('')}
                          aria-label={c.xoaTimKiem}
                          className="ct-anim ct-focus absolute right-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-ct-xs text-ct-text-3 transition-colors duration-[120ms] hover:text-ct-text sm:right-1 sm:h-8 sm:w-8"
                        >
                          <X size={16} aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <div className="max-w-full overflow-x-auto [scrollbar-width:none]">
                      <Tabs
                        items={tabItems}
                        value={loc}
                        onChange={setLoc}
                        ariaLabel={c.boLocNhan}
                        className="max-sm:[&_[role=tab]]:h-10"
                      />
                    </div>
                  </div>

                  {dangLoc && (
                    <p
                      aria-live="polite"
                      className="mt-2.5 text-ct-caption tabular-nums text-ct-text-2"
                    >
                      {soKhop > 0 ? c.soBuocKhop(soKhop) : c.khongCoBuocKhop}
                    </p>
                  )}
                </div>

                {/* Stages list on vertical rail */}
                {chang.length === 0 ? (
                  <EmptyState
                    icon={<Search />}
                    title={c.khongCoBuocKhop}
                    action={
                      dangLoc ? (
                        <Button variant="secondary" size="sm" onClick={xoaBoLoc}>
                          {c.xoaBoLoc}
                        </Button>
                      ) : undefined
                    }
                    className="rounded-ct-lg border border-ct-border bg-ct-surface"
                  />
                ) : (
                  <ol>
                    {chang.map((st, idx) => (
                      <ChangLoTrinhV2
                        key={st.stage}
                        stage={st}
                        allStageNodes={gocTheoStage.get(st.stage) ?? st.nodes}
                        lang={lang}
                        c={c}
                        done={done}
                        currentId={currentId}
                        isFirstStage={idx === 0}
                        isLastStage={idx === chang.length - 1}
                        isCollapsed={!dangLoc && dong.has(st.stage)}
                        isExpandedLong={dangLoc || moRong.has(st.stage)}
                        isFiltering={dangLoc}
                        onToggleCollapse={daoThuGonChang}
                        onExpandLong={moRongChangDai}
                        onCollapseLong={thuGonChangDai}
                        onOpenStep={moBuoc}
                        onToggleDone={xuLyToggleDone}
                      />
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* D. Step drawer */}
      <BangBuocV2
        slug={slug}
        tenLoTrinh={data?.title}
        active={activeBuoc}
        lang={lang}
        oldStrings={oldStrings}
        c={c}
        done={done}
        currentId={currentId}
        isAuthenticated={isAuthenticated}
        toggling={toggling}
        triggerRef={triggerRef}
        onToggleDone={xuLyToggleDone}
        onClose={dongDrawer}
        onSelectStepId={chonBuocTrongDrawer}
        prevId={prevId}
        nextId={nextId}
      />
    </div>
  );
}
