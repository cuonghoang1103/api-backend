'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import type { MonHien, NhomKy } from '@/components/academy/locTheoNganh';
import { AnhBia } from '@/components/courses/chuong-trinh/KhoaHoc';
import { useMucDangXem } from '@/components/courses/chuong-trinh/v2/ThanhHocKy';
import type { TienDoKhoa } from '@/components/courses/lo-trinh/chung';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import HuyHieuDu100 from '@/components/ui/HuyHieuDu100';
import { useSoDone } from '@/hooks/useSoDone';
import { cn, pickLang } from '@/lib/utils';
import {
  chiCoKhungFlm,
  dinhSo,
  giaiMa,
  maKyUrl,
  moTaHocKy,
  nhanChipKy,
  tenHocKy,
  type BoChuAcademyV2,
  type NgonNgu,
} from './chuAcademyV2';
import s from './academyV2.module.css';

export interface DanhSachKyV2Props {
  nhomKyHien: NhomKy[];
  dangLoc: boolean;
  tienDo: Record<string, TienDoKhoa>;
  nn: NgonNgu;
  c: BoChuAcademyV2;
}

function ghiKyLenUrl(giaTri: string | null) {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  if (giaTri) {
    if (params.get('ky') === giaTri) return;
    params.set('ky', giaTri);
  } else {
    if (!params.has('ky')) return;
    params.delete('ky');
  }
  const qs = params.toString();
  const next = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  window.history.replaceState(window.history.state, '', next);
}

export default function DanhSachKyV2({
  nhomKyHien,
  dangLoc,
  tienDo,
  nn,
  c,
}: DanhSachKyV2Props) {
  const dsKy = useMemo(
    () => (dangLoc ? nhomKyHien.filter((k) => k.mon.length > 0) : nhomKyHien),
    [dangLoc, nhomKyHien],
  );

  const ids = useMemo(() => (dangLoc ? dsKy.map((k) => `ky-${k.id}`) : []), [dangLoc, dsKy]);
  const dangXem = useMucDangXem(ids);

  const [kyChonId, setKyChonId] = useState<number | null>(null);
  const daDocUrlRef = useRef(false);
  const asideRef = useRef<HTMLElement>(null);
  const chipRailRef = useRef<HTMLDivElement>(null);
  const cotNoiDungRef = useRef<HTMLDivElement>(null);

  // Đọc `?ky=<n>` một lần khi danh sách kỳ có dữ liệu ở chế độ chưa lọc; ở chế độ lọc thì dọn `?ky`.
  useEffect(() => {
    if (dangLoc) {
      ghiKyLenUrl(null);
      return;
    }
    if (dsKy.length === 0) return;

    if (!daDocUrlRef.current) {
      daDocUrlRef.current = true;
      const tuUrl =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('ky')
          : null;
      const khop = tuUrl
        ? dsKy.find((g) => maKyUrl(g) === tuUrl || String(g.id) === tuUrl)
        : undefined;
      const chon = khop ?? dsKy[0]!;
      setKyChonId(chon.id);
      if (tuUrl) ghiKyLenUrl(maKyUrl(chon));
      return;
    }

    if (kyChonId == null || !dsKy.some((g) => g.id === kyChonId)) {
      setKyChonId(dsKy[0]!.id);
    }
  }, [dangLoc, dsKy, kyChonId]);

  const kyDangChon = useMemo(() => {
    if (dangLoc || dsKy.length === 0) return null;
    return dsKy.find((k) => k.id === kyChonId) ?? dsKy[0] ?? null;
  }, [dangLoc, dsKy, kyChonId]);

  const mucActiveId = dangLoc
    ? (dangXem ?? (dsKy[0] ? `ky-${dsKy[0].id}` : null))
    : kyDangChon
      ? `ky-${kyDangChon.id}`
      : null;

  // Giữ mục đang active nằm gọn trong thanh học kỳ bên trái (lg+).
  useEffect(() => {
    const aside = asideRef.current;
    if (!aside || !mucActiveId) return;
    const row = aside.querySelector<HTMLElement>(`[data-muc="${mucActiveId}"]`);
    if (!row) return;
    const pad = 12;
    const asideRect = aside.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const topRel = rowRect.top - asideRect.top;
    const botRel = rowRect.bottom - asideRect.bottom;
    if (topRel < pad) {
      aside.scrollTop += topRel - pad;
    } else if (botRel > -pad) {
      aside.scrollTop += botRel + pad;
    }
  }, [mucActiveId]);

  // Giữ chip học kỳ đang chọn nằm trong khung cuộn ngang trên điện thoại (< lg).
  useEffect(() => {
    const rail = chipRailRef.current;
    if (!rail || !mucActiveId) return;
    const chip = rail.querySelector<HTMLElement>(`[data-chip="${mucActiveId}"]`);
    if (!chip) return;
    const pad = 16;
    const railRect = rail.getBoundingClientRect();
    const chipRect = chip.getBoundingClientRect();
    if (chipRect.left < railRect.left + pad) {
      rail.scrollLeft += chipRect.left - railRect.left - pad;
    } else if (chipRect.right > railRect.right - pad) {
      rail.scrollLeft += chipRect.right - railRect.right + pad;
    }
  }, [mucActiveId]);

  const chonKyKhongLoc = useCallback((nhom: NhomKy) => {
    setKyChonId(nhom.id);
    ghiKyLenUrl(maKyUrl(nhom));

    const cot = cotNoiDungRef.current;
    if (cot && typeof window !== 'undefined') {
      const top = cot.getBoundingClientRect().top;
      if (top < 80) {
        const giamChuyenDong = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
          top: Math.max(0, window.scrollY + top - 96),
          behavior: giamChuyenDong ? 'auto' : 'smooth',
        });
      }
    }
  }, []);

  const cuonToiKyDaLoc = useCallback((idDom: string) => {
    if (typeof window === 'undefined') return;
    const giamChuyenDong = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(idDom)?.scrollIntoView({
      behavior: giamChuyenDong ? 'auto' : 'smooth',
      block: 'start',
    });
  }, []);

  if (dsKy.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 lg:mt-8 lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10">
      {/* Thanh học kỳ cố định bên trái (lg+) */}
      <aside
        ref={asideRef}
        aria-label={c.hocKyNhan}
        className={cn(
          s.thanhBen,
          'hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:pr-2',
        )}
      >
        <p className="mb-2 px-3 text-ct-caption uppercase tracking-[0.06em] text-ct-text-3">
          {c.hocKyNhan}
        </p>

        <ol className="space-y-0.5">
          {dsKy.map((nhom) => {
            const idDom = `ky-${nhom.id}`;
            const active = mucActiveId === idDom;
            const ten = tenHocKy(nhom.name, nn);
            const lopChung = cn(
              'ct-anim relative flex h-[34px] w-full items-center justify-between gap-2 rounded-ct-sm px-3 text-left text-ct-sm transition-colors duration-[120ms]',
              'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ct-focus',
              active
                ? `${s.dongActive} bg-ct-accent-soft font-semibold text-ct-accent-text`
                : 'text-ct-text-2 hover:bg-ct-surface-2 hover:text-ct-text',
            );

            return (
              <li key={nhom.id}>
                {dangLoc ? (
                  <a
                    href={`#${idDom}`}
                    data-muc={idDom}
                    title={ten}
                    aria-current={active ? 'location' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      cuonToiKyDaLoc(idDom);
                    }}
                    className={lopChung}
                  >
                    <span className="min-w-0 flex-1 truncate">{ten}</span>
                    <span className="shrink-0 text-ct-xs tabular-nums text-ct-text-3">
                      {dinhSo(nhom.mon.length, nn)}
                    </span>
                  </a>
                ) : (
                  <button
                    type="button"
                    data-muc={idDom}
                    title={ten}
                    aria-pressed={active}
                    aria-current={active ? 'true' : undefined}
                    onClick={() => chonKyKhongLoc(nhom)}
                    className={lopChung}
                  >
                    <span className="min-w-0 flex-1 truncate">{ten}</span>
                    <span className="shrink-0 text-ct-xs tabular-nums text-ct-text-3">
                      {dinhSo(nhom.mon.length, nn)}
                    </span>
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </aside>

      {/* Cột phải: dải chip trên điện thoại + nội dung học kỳ */}
      <div ref={cotNoiDungRef} className="min-w-0">
        <div
          ref={chipRailRef}
          role={dangLoc ? 'navigation' : 'group'}
          aria-label={dangLoc ? c.hocKyNhan : c.chonHocKyAria}
          className={cn(
            s.anThanhCuon,
            '-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:hidden',
          )}
        >
          {dsKy.map((nhom) => {
            const idDom = `ky-${nhom.id}`;
            const active = mucActiveId === idDom;
            const nhan = `${nhanChipKy(nhom, nn)} · ${dinhSo(nhom.mon.length, nn)}`;
            const lopChip = cn(
              'ct-anim ct-focus inline-flex h-10 shrink-0 items-center rounded-full border px-3.5 text-ct-xs font-medium tabular-nums whitespace-nowrap transition-colors duration-[120ms]',
              active
                ? 'border-transparent bg-ct-accent-soft text-ct-accent-text'
                : 'border-ct-border bg-ct-surface text-ct-text-2 hover:border-ct-border-strong hover:text-ct-text',
            );

            return dangLoc ? (
              <a
                key={nhom.id}
                href={`#${idDom}`}
                data-chip={idDom}
                aria-current={active ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  cuonToiKyDaLoc(idDom);
                }}
                className={lopChip}
              >
                {nhan}
              </a>
            ) : (
              <button
                key={nhom.id}
                type="button"
                data-chip={idDom}
                aria-pressed={active}
                aria-current={active ? 'true' : undefined}
                onClick={() => chonKyKhongLoc(nhom)}
                className={lopChip}
              >
                {nhan}
              </button>
            );
          })}
        </div>

        {dangLoc ? (
          <div>
            {dsKy.map((nhom, idx) => (
              <PhanKyV2
                key={nhom.id}
                nhom={nhom}
                dauTien={idx === 0}
                tienDo={tienDo}
                nn={nn}
                c={c}
              />
            ))}
          </div>
        ) : (
          kyDangChon && (
            <PhanKyV2
              key={kyDangChon.id}
              nhom={kyDangChon}
              dauTien
              tienDo={tienDo}
              nn={nn}
              c={c}
            />
          )
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── Mục một học kỳ ───────────────────────────── */

function PhanKyV2({
  nhom,
  dauTien,
  tienDo,
  nn,
  c,
}: {
  nhom: NhomKy;
  dauTien: boolean;
  tienDo: Record<string, TienDoKhoa>;
  nn: NgonNgu;
  c: BoChuAcademyV2;
}) {
  const [moSapCo, setMoSapCo] = useState(false);
  const sapCoPanelId = useId();

  const tenKy = tenHocKy(nhom.name, nn);
  const moTa = moTaHocKy(nhom.description, nn);
  const tongBai = useMemo(
    () => nhom.mon.reduce((sum, m) => sum + (m.course.totalLessons || 0), 0),
    [nhom.mon],
  );

  const { coBaiGiang, sapCoBaiGiang } = useMemo(() => {
    const co: MonHien[] = [];
    const sap: MonHien[] = [];
    for (const m of nhom.mon) {
      if (chiCoKhungFlm(m.course)) sap.push(m);
      else co.push(m);
    }
    return { coBaiGiang: co, sapCoBaiGiang: sap };
  }, [nhom.mon]);

  return (
    <article
      id={`ky-${nhom.id}`}
      aria-labelledby={`ky-${nhom.id}-tieu-de`}
      className={cn(
        s.neo,
        dauTien ? 'mt-4 lg:mt-0' : 'mt-10 border-t border-ct-border pt-8',
      )}
    >
      <header>
        <p className="text-ct-xs tabular-nums text-ct-text-3">
          {c.tomTatKy(nhom.mon.length, tongBai)}
        </p>
        <h2
          id={`ky-${nhom.id}-tieu-de`}
          className="mt-0.5 font-ct-heading text-ct-h2 font-semibold text-ct-text sm:mt-1"
        >
          {tenKy}
        </h2>
        {moTa && <p className="mt-1 max-w-[68ch] text-ct-sm text-ct-text-2">{moTa}</p>}
      </header>

      {nhom.mon.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title={c.kyChuaCoMon}
            className="rounded-ct-lg border border-ct-border bg-ct-surface py-8"
          />
        </div>
      ) : (
        <>
          {coBaiGiang.length > 0 && (
            <ul
              className={cn(
                s.luoiMon,
                'mt-3 divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface sm:mt-4 xl:grid xl:grid-cols-2 xl:divide-y-0',
              )}
            >
              {coBaiGiang.map((muc) => (
                <HangMonV2
                  key={muc.course.id}
                  muc={muc}
                  maDuPhong={nhom.code}
                  tienDo={tienDo[muc.course.slug]}
                  nn={nn}
                  c={c}
                />
              ))}
            </ul>
          )}

          {sapCoBaiGiang.length > 0 && (
            <div className="mt-4">
              <button
                type="button"
                aria-expanded={moSapCo}
                aria-controls={sapCoPanelId}
                onClick={() => setMoSapCo((v) => !v)}
                className="ct-anim ct-focus flex min-h-10 w-full items-center justify-between gap-3 rounded-ct-md border border-ct-border bg-ct-surface px-3.5 py-2.5 text-left transition-colors duration-[120ms] hover:border-ct-border-strong hover:bg-ct-surface-2 sm:px-4"
              >
                <div className="min-w-0">
                  <p className="text-ct-sm font-semibold tabular-nums text-ct-text">
                    {c.sapCoBaiGiangDem(sapCoBaiGiang.length)}
                  </p>
                  <p className="mt-0.5 text-ct-xs text-ct-text-2">{c.sapCoBaiGiangMoTa}</p>
                </div>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={cn(
                    'ct-anim shrink-0 text-ct-text-3 transition-transform duration-[120ms]',
                    moSapCo && 'rotate-180',
                  )}
                />
              </button>

              <div id={sapCoPanelId} hidden={!moSapCo} className="mt-2">
                {moSapCo && (
                  <ul
                    className={cn(
                      s.luoiMon,
                      'divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface xl:grid xl:grid-cols-2 xl:divide-y-0',
                    )}
                  >
                    {sapCoBaiGiang.map((muc) => (
                      <HangMonV2
                        key={muc.course.id}
                        muc={muc}
                        maDuPhong={nhom.code}
                        tienDo={tienDo[muc.course.slug]}
                        nn={nn}
                        c={c}
                        moNhat
                      />
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </article>
  );
}

/* ───────────────────────────── Hàng môn học ───────────────────────────── */

function HuyHieuMon({
  muc,
  daXong,
  c,
}: {
  muc: MonHien;
  daXong: boolean;
  c: BoChuAcademyV2;
}) {
  const soDone = useSoDone();
  if (daXong) {
    return <Badge tone="success">{c.daXong}</Badge>;
  }
  if (muc.isProject) {
    return (
      <Badge tone="accent" title={c.duAnOjtTip}>
        {c.duAnOjt}
      </Badge>
    );
  }
  if (muc.isOld) {
    return (
      <Badge tone="neutral" title={c.maCuTip}>
        {c.maCu}
      </Badge>
    );
  }
  if (soDone(muc.course.slug)) {
    return <HuyHieuDu100 slug={muc.course.slug} bien="phang" />;
  }
  return null;
}

export function HangMonV2({
  muc,
  maDuPhong,
  tienDo,
  nn,
  c,
  moNhat = false,
}: {
  muc: MonHien;
  maDuPhong?: string;
  tienDo?: TienDoKhoa;
  nn: NgonNgu;
  c: BoChuAcademyV2;
  moNhat?: boolean;
}) {
  const { course } = muc;
  const tenMon = giaiMa(pickLang(course.title, nn));
  const maMon = (course.courseCode || maDuPhong || '').trim();
  const pct = tienDo ? Math.max(0, Math.min(100, Math.round(tienDo.pct))) : 0;
  const soDone = useSoDone();
  const daXong = Boolean(tienDo && pct >= 100);
  const dangHocDo = Boolean(tienDo && pct > 0 && pct < 100);

  const soBai = course.totalLessons || 0;
  const nhanBai = soBai > 0 ? c.soBai(soBai) : moNhat ? c.khungFlmNgan : c.soBai(0);

  const coHuyHieu = Boolean(
    daXong || muc.isProject || muc.isOld || soDone(course.slug),
  );

  return (
    <li className="min-w-0">
      <Link
        href={`/courses/${course.slug}`}
        className={cn(
          'group ct-anim grid grid-cols-[96px_minmax(0,1fr)] items-start gap-3 px-3 py-2 transition-[background-color,opacity] duration-[120ms] ease-ct hover:bg-ct-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ct-focus sm:grid-cols-[144px_minmax(0,1fr)_auto] sm:items-center sm:gap-4 sm:px-4',
          moNhat && 'opacity-60 hover:opacity-100 focus-visible:opacity-100',
        )}
      >
        <div className="relative aspect-video overflow-hidden rounded-ct-sm border border-ct-border bg-ct-surface-2">
          <AnhBia
            m={{
              thumbnailUrl: course.thumbnailUrl ?? null,
              courseCode: course.courseCode ?? null,
            }}
            ten={tenMon}
            className={`${s.anhBia} absolute inset-0 h-full w-full object-cover`}
          />
        </div>

        <div className="min-w-0">
          {maMon && (
            <p className="text-ct-xs font-semibold tabular-nums tracking-[0.02em] text-ct-text-3">
              {maMon}
            </p>
          )}

          <p
            title={tenMon}
            className="ct-anim line-clamp-2 text-ct-body font-semibold leading-snug text-ct-text transition-colors duration-[120ms] group-hover:text-ct-accent-text"
          >
            {tenMon}
          </p>

          {dangHocDo ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-ct-xs tabular-nums text-ct-text-3">
              {soBai > 0 && <span className="shrink-0">{nhanBai}</span>}
              <div className="flex min-w-[96px] max-w-[180px] flex-1 items-center gap-2">
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={pct}
                  aria-label={c.tienDoAria(pct)}
                  className="h-1 flex-1 overflow-hidden rounded-full bg-ct-surface-3"
                >
                  <div className="h-full rounded-full bg-ct-accent" style={{ width: `${pct}%` }} />
                </div>
                <span className="shrink-0 font-medium text-ct-accent-text">{pct}%</span>
              </div>
              {coHuyHieu && (
                <span className="inline-flex sm:hidden">
                  <HuyHieuMon muc={muc} daXong={daXong} c={c} />
                </span>
              )}
            </div>
          ) : (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-xs tabular-nums text-ct-text-3">
              <span>{nhanBai}</span>
              {coHuyHieu && (
                <span className="inline-flex sm:hidden">
                  <HuyHieuMon muc={muc} daXong={daXong} c={c} />
                </span>
              )}
            </div>
          )}
        </div>

        <div className="hidden sm:flex sm:items-center sm:justify-self-end">
          <HuyHieuMon muc={muc} daXong={daXong} c={c} />
        </div>
      </Link>
    </li>
  );
}
