'use client';

import { mmss } from '@/lib/soDoHoc';
import type { TienDoKhoa } from '@/components/courses/lo-trinh/chung';
import { Fragment } from 'react';
import { LinkThe } from '@/components/common/LinkThe';
import type { MonChuongTrinh } from '@/types';
import { Badge } from '@/components/ui/Badge';
import HuyHieuDu100 from '@/components/ui/HuyHieuDu100';
import { useSoDone } from '@/hooks/useSoDone';
import { cn, pickLang } from '@/lib/utils';
import { gioThe } from '@/lib/thoiLuongKhoa';
import { AnhBia } from '../KhoaHoc';
import { tenNganh, type BoChu, type NgonNgu } from '../chu';
import v2s from './v2.module.css';

function gioHopLe(m: MonChuongTrinh, c: BoChu, nn: NgonNgu): string {
  return gioThe(c.gio(m.totalDurationSeconds), m.thoiLuongThieu, nn);
}

function useCoTrangThaiKhoa(m: MonChuongTrinh): boolean {
  const soDone = useSoDone();
  return Boolean(
    m.sapRaMat ||
      m.dangSoan ||
      (m.progress != null && m.progress >= 100) ||
      soDone(m.slug),
  );
}

function HuyHieuTrangThaiPhang({ m, c }: { m: MonChuongTrinh; c: BoChu }) {
  const soDone = useSoDone();
  if (m.sapRaMat) return <Badge tone="accent">{c.sapRaMat}</Badge>;
  if (m.dangSoan) {
    return (
      <Badge tone="warning" title={c.dangSoanGiaiThich}>
        {c.dangSoan}
      </Badge>
    );
  }
  if (m.progress != null && m.progress >= 100) {
    return <Badge tone="success">{c.daXong}</Badge>;
  }
  if (soDone(m.slug)) {
    return <HuyHieuDu100 slug={m.slug} bien="phang" />;
  }
  return null;
}

function HuyHieuTrangThaiAnh({ m, c }: { m: MonChuongTrinh; c: BoChu }) {
  const soDone = useSoDone();
  if (m.sapRaMat) {
    return (
      <Badge className="border border-ct-border bg-ct-surface text-ct-accent-text shadow-ct-1">
        {c.sapRaMat}
      </Badge>
    );
  }
  if (m.dangSoan) {
    return (
      <Badge
        title={c.dangSoanGiaiThich}
        className="border border-ct-border bg-ct-surface text-ct-warning shadow-ct-1"
      >
        {c.dangSoan}
      </Badge>
    );
  }
  if (m.progress != null && m.progress >= 100) {
    return (
      <Badge className="border border-ct-border bg-ct-surface text-ct-success shadow-ct-1">
        {c.daXong}
      </Badge>
    );
  }
  if (soDone(m.slug)) {
    return (
      <HuyHieuDu100
        slug={m.slug}
        bien="phang"
        className="border border-ct-border bg-ct-surface shadow-ct-1"
      />
    );
  }
  return null;
}

export function ThanhTienDoV2({
  p,
  c,
  gioiHanRong = true,
}: {
  p: number;
  c: BoChu;
  gioiHanRong?: boolean;
}) {
  const phanTram = Math.max(0, Math.min(100, Math.round(p)));
  const nhan = c.tienDo(phanTram);
  return (
    <div className="flex w-full items-center gap-2.5">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={phanTram}
        aria-label={nhan}
        className={cn(
          'h-1 w-full overflow-hidden rounded-full bg-ct-surface-3',
          gioiHanRong && 'max-w-[200px]',
        )}
      >
        <div className="h-full rounded-full bg-ct-accent" style={{ width: `${phanTram}%` }} />
      </div>
      <span className="shrink-0 text-ct-xs tabular-nums text-ct-accent-text">{nhan}</span>
    </div>
  );
}

/** Hàng khoá học trong danh sách (chế độ "Theo lộ trình"). */
export function HangKhoaV2({
  m,
  nn,
  c,
  so,
}: {
  m: MonChuongTrinh;
  nn: NgonNgu;
  c: BoChu;
  so?: number;
}) {
  const ten = pickLang(m.title, nn);
  const moTa = pickLang(m.shortDescription, nn);
  const gio = gioHopLe(m, c, nn);
  const nganh = tenNganh(m.categorySlug, m.categoryName, nn);
  const cap = c.capDo[m.level] ?? m.level;
  const soDone = useSoDone();
  const xong = m.progress != null && m.progress >= 100;
  const dangHocDo = Boolean(m.isEnrolled && m.progress != null && m.progress > 0 && m.progress < 100);
  const coTrangThai = useCoTrangThaiKhoa(m);

  const thongTinChinh: string[] = m.sapRaMat
    ? m.soBaiDuKien
      ? [c.khung(m.soChuongDuKien ?? 0, m.soBaiDuKien)]
      : []
    : [m.totalLessons > 0 ? c.bai(m.totalLessons) : '', gio].filter(Boolean);

  return (
    <li className="min-w-0">
      <LinkThe
        href={`/courses/${m.slug}`}
        className={cn(
          'group ct-anim grid items-start gap-3 px-3 py-2 transition-colors duration-[120ms] ease-ct hover:bg-ct-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ct-focus sm:items-center sm:gap-4 sm:px-4 sm:py-1.5',
          so == null
            ? 'grid-cols-[96px_minmax(0,1fr)] sm:grid-cols-[144px_minmax(0,1fr)_auto]'
            : 'grid-cols-[20px_96px_minmax(0,1fr)] sm:grid-cols-[24px_144px_minmax(0,1fr)_auto]',
        )}
      >
        {so != null && (
          <span className="pt-0.5 text-center text-ct-sm font-semibold tabular-nums text-ct-text-3 sm:pt-0">
            {so}
          </span>
        )}

        <div className="relative aspect-video overflow-hidden rounded-ct-sm border border-ct-border bg-ct-surface-2">
          <AnhBia m={m} ten={ten} rong="(min-width: 640px) 144px, 96px" className={`${v2s.anhBia} absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100`} />
        </div>

        <div className="min-w-0">
          <p
            title={ten}
            className="ct-anim line-clamp-2 text-ct-body font-semibold leading-[1.3] text-ct-text transition-colors duration-[120ms] group-hover:text-ct-accent-text sm:leading-snug"
          >
            {ten}
          </p>

          {moTa && !dangHocDo && (
            <p className="mt-0.5 hidden text-ct-sm text-ct-text-2 sm:line-clamp-1">{moTa}</p>
          )}

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-xs tabular-nums text-ct-text-3">
            {thongTinChinh.map((muc, i) => (
              <Fragment key={muc}>
                {i > 0 && <span aria-hidden="true">·</span>}
                <span>{muc}</span>
              </Fragment>
            ))}
            {thongTinChinh.length > 0 && (
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
            )}
            <span className="hidden sm:inline">{nganh}</span>

            {thongTinChinh.length > 0 && (
              <span aria-hidden="true" className="sm:hidden">
                ·
              </span>
            )}
            <span className="sm:hidden">{cap}</span>
            {coTrangThai && (
              <span className="inline-flex sm:hidden">
                <HuyHieuTrangThaiPhang m={m} c={c} />
              </span>
            )}
          </div>

          {dangHocDo && (
            <div className="mt-1.5">
              <ThanhTienDoV2 p={m.progress!} c={c} />
            </div>
          )}
        </div>

        <div className="hidden sm:flex sm:items-center sm:gap-2 sm:justify-self-end">
          <HuyHieuTrangThaiPhang m={m} c={c} />
          {xong && soDone(m.slug) ? (
            <HuyHieuDu100 slug={m.slug} bien="phang" />
          ) : (
            <Badge tone="neutral">{cap}</Badge>
          )}
        </div>
      </LinkThe>
    </li>
  );
}

/** Thẻ khoá học dạng lưới (chế độ "Theo chuyên ngành" và "Tất cả") — dưới sm tự chuyển thành hàng ngang gọn. */
export function TheKhoaV2({
  m,
  nn,
  c,
}: {
  m: MonChuongTrinh;
  nn: NgonNgu;
  c: BoChu;
}) {
  const ten = pickLang(m.title, nn);
  const moTa = pickLang(m.shortDescription, nn);
  const gio = gioHopLe(m, c, nn);
  const nganh = tenNganh(m.categorySlug, m.categoryName, nn);
  const cap = c.capDo[m.level] ?? m.level;
  const soDone = useSoDone();
  const xong = m.progress != null && m.progress >= 100;
  const dangHocDo = Boolean(m.isEnrolled && m.progress != null && m.progress > 0 && m.progress < 100);
  const coTrangThai = useCoTrangThaiKhoa(m);

  const thongTinChinh: string[] = m.sapRaMat
    ? m.soBaiDuKien
      ? [c.khung(m.soChuongDuKien ?? 0, m.soBaiDuKien)]
      : []
    : [m.totalLessons > 0 ? c.bai(m.totalLessons) : '', gio].filter(Boolean);

  const metaTren = [m.loTrinhKy ? c.kyNgan(m.loTrinhKy) : '', nganh].filter(Boolean).join(' · ');

  return (
    <li className="min-w-0">
      <LinkThe
        href={`/courses/${m.slug}`}
        className="group ct-anim ct-lift grid h-full grid-cols-[96px_minmax(0,1fr)] items-start gap-3 overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface p-3 transition-[border-color,box-shadow,translate] duration-[160ms] ease-ct hover:border-ct-border-strong hover:shadow-ct-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus sm:flex sm:flex-col sm:items-stretch sm:gap-0 sm:p-0"
      >
        <div className="relative aspect-video overflow-hidden rounded-ct-sm border border-ct-border bg-ct-surface-2 sm:rounded-none sm:border-x-0 sm:border-b sm:border-t-0">
          <AnhBia m={m} ten={ten} rong="(min-width: 640px) 290px, 96px" className={`${v2s.anhBia} absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100`} />
          {coTrangThai && (
            <div className="absolute left-2.5 top-2.5 hidden sm:flex">
              <HuyHieuTrangThaiAnh m={m} c={c} />
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col sm:p-4">
          <p className="hidden text-ct-xs tabular-nums text-ct-text-3 sm:block">{metaTren}</p>

          <h3
            title={ten}
            className="ct-anim line-clamp-2 font-ct-heading text-ct-body font-semibold leading-[1.3] text-ct-text transition-colors duration-[120ms] group-hover:text-ct-accent-text sm:mt-1 sm:min-h-[3rem] sm:text-ct-h4"
          >
            {ten}
          </h3>

          <p className="mt-1.5 hidden text-ct-sm text-ct-text-2 sm:line-clamp-2 sm:min-h-[2.75rem]">
            {moTa}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-xs tabular-nums text-ct-text-3 sm:hidden">
            {thongTinChinh.map((muc, i) => (
              <Fragment key={muc}>
                {i > 0 && <span aria-hidden="true">·</span>}
                <span>{muc}</span>
              </Fragment>
            ))}
            {thongTinChinh.length > 0 && <span aria-hidden="true">·</span>}
            <span>{cap}</span>
            {coTrangThai && (
              <span className="inline-flex">
                <HuyHieuTrangThaiPhang m={m} c={c} />
              </span>
            )}
          </div>

          {dangHocDo && (
            <div className="mt-1.5 sm:hidden">
              <ThanhTienDoV2 p={m.progress!} c={c} />
            </div>
          )}

          <div className="mt-auto hidden items-center justify-between gap-2 pt-4 text-ct-xs tabular-nums text-ct-text-3 sm:flex">
            {dangHocDo ? (
              <ThanhTienDoV2 p={m.progress!} c={c} gioiHanRong={false} />
            ) : (
              <>
                <span className="truncate">{thongTinChinh.join(' · ')}</span>
                {xong && soDone(m.slug) ? (
                  <HuyHieuDu100 slug={m.slug} bien="phang" />
                ) : (
                  <Badge tone="neutral">{cap}</Badge>
                )}
              </>
            )}
          </div>
        </div>
      </LinkThe>
    </li>
  );
}

/** Thẻ nhỏ mục "Học tiếp". */
export function MucHocTiepV2({
  m,
  nn,
  c,
  td,
}: {
  /** KH-11: bài đang học và chỗ dừng (từ useTienDo). */
  td?: TienDoKhoa;
  m: MonChuongTrinh;
  nn: NgonNgu;
  c: BoChu;
}) {
  const ten = pickLang(m.title, nn);
  const bai = td?.baiGanNhat ? pickLang(td.baiGanNhat, nn) : '';
  return (
    <li className="min-w-0">
      <LinkThe
        href={td?.duong ?? `/courses/${m.slug}`}
        className="group ct-anim flex items-center gap-3 rounded-ct-lg border border-ct-border bg-ct-surface p-3 transition-[border-color,box-shadow] duration-[120ms] ease-ct hover:border-ct-border-strong hover:shadow-ct-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
      >
        <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-ct-sm border border-ct-border bg-ct-surface-2">
          <AnhBia m={m} ten={ten} rong="96px" className={`${v2s.anhBia} absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100`} />
        </div>
        <div className="min-w-0 flex-1">
          <p
            title={ten}
            className="ct-anim line-clamp-2 text-ct-sm font-semibold text-ct-text transition-colors duration-[120ms] group-hover:text-ct-accent-text"
          >
            {ten}
          </p>
          {bai && (
            <p className="mt-0.5 truncate text-ct-xs text-ct-text-2" title={bai}>
              {bai}{td?.giay && td.giay >= 5 ? ` · ${nn === 'en' ? 'at' : 'phút'} ${mmss(td.giay)}` : ''}
            </p>
          )}
          <div className="mt-2">
            <ThanhTienDoV2 p={m.progress ?? 0} c={c} />
          </div>
        </div>
      </LinkThe>
    </li>
  );
}
