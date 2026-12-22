'use client';

import { useTienDo } from '@/components/courses/lo-trinh/chung';
import BaiKhop from './BaiKhop';
import { Fragment, useId, useMemo, type ReactNode } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, Search, X } from 'lucide-react';
import type { ChuongTrinhDaoTao, MonChuongTrinh } from '@/types';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Tabs } from '@/components/ui/Tabs';
import { cn } from '@/lib/utils';
import { chonNgonNgu, tenNganh, type BoChu, type CheDoXem, type NgonNgu } from '../chu';
import { ThanhHocKyDesktop, ThanhHocKyMobile, useMucDangXem } from './ThanhHocKy';
import { HangKhoaV2, MucHocTiepV2, TheKhoaV2 } from './TheKhoaV2';
import v2s from './v2.module.css';
import KhuNoiBatKhoa from '../../noi-bat/KhuNoiBatKhoa';

const CHE_DO: readonly CheDoXem[] = ['lo-trinh', 'chuyen-nganh', 'tat-ca'];
const CAP_DO = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
const LUOI_V2 = 'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4';

export interface TrangV2Props {
  duLieu: ChuongTrinhDaoTao | null;
  c: BoChu;
  nn: NgonNgu;
  xem: CheDoXem;
  setXem: (x: CheDoXem) => void;
  oTim: string;
  setOTim: (v: string) => void;
  capDo: string;
  setCapDo: (v: string) => void;
  chuyenNganh: string;
  setChuyenNganh: (v: string) => void;
  tatCa: MonChuongTrinh[];
  khop: (m: MonChuongTrinh, boQuaNganh?: boolean) => boolean;
  cacNganh: { slug: string; ten: string; so: number }[];
  dangHoc: MonChuongTrinh[];
  coLoc: boolean;
  xoaLoc: () => void;
  loi: boolean;
  tai: () => void;
  daDangNhap: boolean;
  daiApp?: ReactNode;
}

export default function TrangV2({
  duLieu,
  c,
  nn,
  xem,
  setXem,
  oTim,
  setOTim,
  capDo,
  setCapDo,
  chuyenNganh,
  setChuyenNganh,
  tatCa,
  khop,
  cacNganh,
  dangHoc,
  coLoc,
  xoaLoc,
  loi,
  tai,
  daiApp,
}: TrangV2Props) {
  const { tienDo } = useTienDo();
  // KH-07: đang tìm ⇒ kết quả đứng ngay dưới ô tìm, không bị hai khu giới thiệu đẩy xuống dưới mép màn hình.
  const dangTim = oTim.trim().length > 0;
  return (
    <div className={`${v2s.vungChu} min-h-screen bg-ct-canvas pb-20 pt-20 text-ct-text sm:pt-24`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <DauTrangV2 duLieu={duLieu} loi={loi} c={c} nn={nn} />

        {!dangTim && dangHoc.length > 0 && (
          <section aria-labelledby="hoc-tiep" className="mt-8">
            <h2 id="hoc-tiep" className="font-ct-heading text-ct-h4 font-semibold text-ct-text">
              {c.dangHoc}
            </h2>
            <ul className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {dangHoc.map((m) => (
                <MucHocTiepV2 key={m.id} td={tienDo[m.slug]} m={m} nn={nn} c={c} />
              ))}
            </ul>
          </section>
        )}

        {/* Giai đoạn 7b: khu "Khoá nổi bật / Đang hot / Nâng cao" kiểu trang khuyến mãi (mọi khoá miễn phí). */}
        {duLieu && !dangTim && <KhuNoiBatKhoa tatCa={tatCa} nn={nn} c={c} className="mt-10 sm:mt-12" />}

        {!duLieu ? (
          loi ? (
            <main className="mt-8">
              <EmptyState
                icon={<AlertCircle />}
                title={c.loi}
                action={
                  <Button variant="secondary" size="md" onClick={tai}>
                    {c.thuLai}
                  </Button>
                }
                className="rounded-ct-lg border border-ct-border bg-ct-surface"
              />
            </main>
          ) : (
            <KhungChoV2 xem={xem} c={c} />
          )
        ) : (
          <>
            <ThanhCongCuV2
              c={c}
              nn={nn}
              xem={xem}
              setXem={setXem}
              oTim={oTim}
              setOTim={setOTim}
              capDo={capDo}
              setCapDo={setCapDo}
              cacNganh={cacNganh}
              chuyenNganh={chuyenNganh}
              setChuyenNganh={setChuyenNganh}
            />

            <BaiKhop q={oTim} nn={nn} />

            <main>
              {xem === 'lo-trinh' ? (
                <XemLoTrinhV2
                  duLieu={duLieu}
                  c={c}
                  nn={nn}
                  khop={(m) => khop(m, true)}
                  coLoc={coLoc}
                  xoaLoc={xoaLoc}
                />
              ) : xem === 'chuyen-nganh' ? (
                <XemChuyenNganhV2
                  tatCa={tatCa}
                  cacNganh={cacNganh}
                  c={c}
                  nn={nn}
                  khop={khop}
                  xoaLoc={xoaLoc}
                />
              ) : (
                <XemTatCaV2
                  tatCa={tatCa}
                  c={c}
                  nn={nn}
                  khop={khop}
                  coLoc={coLoc}
                  xoaLoc={xoaLoc}
                />
              )}
            </main>
          </>
        )}

        {daiApp && <div className="mt-16 border-t border-ct-border pt-10">{daiApp}</div>}
      </div>
    </div>
  );
}

/* ───────────────────────────── A. Hero ───────────────────────────── */

function DauTrangV2({
  duLieu,
  loi,
  c,
  nn,
}: {
  duLieu: ChuongTrinhDaoTao | null;
  loi: boolean;
  c: BoChu;
  nn: NgonNgu;
}) {
  const soKy = duLieu ? duLieu.nam.reduce((t, n) => t + n.ky.length, 0) : 0;
  const dinhSo = (n: number) => n.toLocaleString(nn === 'en' ? 'en-US' : 'vi-VN');

  const so: Array<[string, string]> = duLieu
    ? [
        [dinhSo(duLieu.tong.khoa), c.soKhoaNgan],
        [dinhSo(soKy), c.soKy],
        [dinhSo(duLieu.tong.bai), c.soBaiNgan],
        ...(duLieu.tong.gio > 0 ? [[dinhSo(duLieu.tong.gio), c.soGio] as [string, string]] : []),
      ]
    : [];

  const hocDuoc = duLieu
    ? [...duLieu.nam.flatMap((n) => n.ky.flatMap((k) => k.mon)), ...duLieu.chuaXep]
    : [];
  const coCo = hocDuoc.some((m) => typeof m.dangSoan === 'boolean');
  const soDangSoan = hocDuoc.filter((m) => m.dangSoan).length;

  return (
    <header>
      <nav aria-label="Breadcrumb" className="mb-1.5 hidden text-ct-xs text-ct-text-3 sm:block">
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
            {c.duongDan}
          </li>
        </ol>
      </nav>

      <h1 className="font-ct-heading text-ct-h1 font-semibold text-ct-text [text-wrap:balance]">
        {c.tieuDeTruoc} {c.tieuDeNhan}
      </h1>

      <p className="mt-2 line-clamp-2 max-w-[68ch] text-ct-body text-ct-text-2 sm:mt-3 sm:line-clamp-none">
        {c.loiDan}
      </p>

      {!duLieu ? (
        !loi ? (
          <div className="mt-2.5 h-5 w-72 max-w-full rounded-ct-xs bg-ct-surface-2 sm:mt-4" aria-hidden="true" />
        ) : null
      ) : (
        <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-sm tabular-nums text-ct-text-2 sm:mt-4">
          {so.map(([gt, nhan], idx) => (
            <Fragment key={nhan}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-ct-text-3">
                  ·
                </span>
              )}
              <span>
                <strong className="font-semibold text-ct-text">{gt}</strong> {nhan}
              </span>
            </Fragment>
          ))}
        </p>
      )}

      {coCo && (
        <ul className="mt-2 hidden flex-wrap items-center gap-x-4 gap-y-1 text-ct-xs tabular-nums text-ct-text-2 sm:flex">
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-ct-success" />
            <span>{c.daSoanTron(hocDuoc.length - soDangSoan)}</span>
          </li>
          {soDangSoan > 0 && (
            <li className="inline-flex items-center gap-1.5" title={c.dangSoanGiaiThich}>
              <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-ct-warning" />
              <span>{c.dangSoanDem(soDangSoan)}</span>
            </li>
          )}
        </ul>
      )}

      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-sm text-ct-text-2 sm:mt-4">
        <span>{c.academyTieuDe}</span>
        <Link
          href="/academy"
          className="ct-focus inline-flex items-center gap-1 rounded-ct-xs font-medium text-ct-accent-text underline-offset-4 hover:underline max-lg:min-h-10 max-lg:-my-2.5"
        >
          <span>{c.academyNut}</span>
          <ArrowRight size={16} aria-hidden="true" className="shrink-0" />
        </Link>
      </p>
    </header>
  );
}

/* ───────────────────────────── B. Toolbar ───────────────────────────── */

function ThanhCongCuV2({
  c,
  nn,
  xem,
  setXem,
  oTim,
  setOTim,
  capDo,
  setCapDo,
  cacNganh,
  chuyenNganh,
  setChuyenNganh,
}: {
  c: BoChu;
  nn: NgonNgu;
  xem: CheDoXem;
  setXem: (x: CheDoXem) => void;
  oTim: string;
  setOTim: (v: string) => void;
  capDo: string;
  setCapDo: (v: string) => void;
  cacNganh: { slug: string; ten: string; so: number }[];
  chuyenNganh: string;
  setChuyenNganh: (v: string) => void;
}) {
  const searchId = useId();
  const levelId = useId();

  const tabItems = useMemo(
    () =>
      CHE_DO.map((id) => ({
        id,
        label: (
          <>
            <span className="sm:hidden">{c.cheDoNgan[id]}</span>
            <span className="hidden sm:inline">{c.cheDo[id]}</span>
          </>
        ),
      })),
    [c],
  );

  return (
    <div className="mt-5 sm:mt-8">
      <div className="flex flex-col gap-1.5 sm:gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <Tabs
          items={tabItems}
          value={xem}
          onChange={setXem}
          size="md"
          ariaLabel={c.xemTheo}
          className="flex w-full max-lg:p-0.5 max-lg:[&>[role=tab]]:h-10 [&>[role=tab]]:flex-1 lg:inline-flex lg:w-auto lg:[&>[role=tab]]:flex-initial"
        />

        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1 lg:w-80 lg:flex-none">
            <label htmlFor={searchId} className="sr-only">
              {c.timKiem}
            </label>
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ct-text-3"
            />
            <input
              id={searchId}
              type="search"
              value={oTim}
              onChange={(e) => setOTim(e.target.value)}
              placeholder={c.timGoiY}
              className="ct-anim h-10 w-full rounded-ct-sm border border-ct-border bg-ct-surface pl-9 pr-9 text-ct-sm text-ct-text transition-colors duration-[120ms] placeholder:text-ct-text-3 hover:border-ct-border-strong focus:border-ct-accent focus:outline-none focus:ring-2 focus:ring-ct-accent-soft [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
            />
            {oTim && (
              <button
                type="button"
                onClick={() => setOTim('')}
                aria-label={c.xoaTim}
                className="ct-anim ct-focus absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-ct-xs text-ct-text-3 transition-colors duration-[120ms] hover:bg-ct-surface-2 hover:text-ct-text max-lg:right-0 max-lg:h-10 max-lg:w-10"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="shrink-0">
            <label htmlFor={levelId} className="sr-only">
              {c.moiCapDo}
            </label>
            <select
              id={levelId}
              value={capDo}
              onChange={(e) => setCapDo(e.target.value)}
              className="ct-anim h-10 cursor-pointer rounded-ct-sm border border-ct-border bg-ct-surface px-3 text-ct-sm text-ct-text transition-colors duration-[120ms] hover:border-ct-border-strong focus:border-ct-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
            >
              <option value="">{c.moiCapDo}</option>
              {CAP_DO.map((l) => (
                <option key={l} value={l}>
                  {c.capDo[l]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {xem !== 'lo-trinh' && (
        <ChipNganhV2
          c={c}
          nn={nn}
          cacNganh={cacNganh}
          dangChon={chuyenNganh}
          onChon={setChuyenNganh}
        />
      )}
    </div>
  );
}

function ChipNganhV2({
  c,
  nn,
  cacNganh,
  dangChon,
  onChon,
}: {
  c: BoChu;
  nn: NgonNgu;
  cacNganh: { slug: string; ten: string; so: number }[];
  dangChon: string;
  onChon: (v: string) => void;
}) {
  const chip = (slug: string, nhan: string, so?: number) => {
    const chon = dangChon === slug;
    return (
      <button
        key={slug || '__all'}
        type="button"
        aria-pressed={chon}
        onClick={() => onChon(slug)}
        className={cn(
          'ct-anim ct-focus inline-flex h-10 shrink-0 items-center rounded-full border px-3 text-ct-xs font-medium whitespace-nowrap transition-colors duration-[120ms] lg:h-8',
          chon
            ? 'border-transparent bg-ct-accent-soft text-ct-accent-text'
            : 'border-ct-border bg-ct-surface text-ct-text-2 hover:border-ct-border-strong hover:text-ct-text',
        )}
      >
        <span>{nhan}</span>
        {so != null && <span className="ml-1.5 tabular-nums text-ct-text-3">{so}</span>}
      </button>
    );
  };

  return (
    <div
      className={`${v2s.anThanhCuon} -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0`}
    >
      {chip('', c.moiChuyenNganh)}
      {cacNganh.map((n) => chip(n.slug, tenNganh(n.slug, n.ten, nn), n.so))}
    </div>
  );
}

function DongKetQuaV2({ nhan, c, xoaLoc }: { nhan: string; c: BoChu; xoaLoc?: () => void }) {
  return (
    <p
      className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-xs tabular-nums text-ct-text-3"
      aria-live="polite"
    >
      <span>{nhan}</span>
      {xoaLoc && (
        <>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={xoaLoc}
            className="ct-focus inline-flex items-center rounded-ct-xs font-medium text-ct-accent-text underline-offset-4 hover:underline max-lg:min-h-10 max-lg:-my-2.5"
          >
            {c.boLocXoa}
          </button>
        </>
      )}
    </p>
  );
}

function KhongCoV2({ c, xoaLoc }: { c: BoChu; xoaLoc: () => void }) {
  return (
    <EmptyState
      icon={<Search />}
      title={c.khongCo}
      action={
        <Button variant="link" onClick={xoaLoc} className="min-h-10">
          {c.boLocXoa}
        </Button>
      }
      className="rounded-ct-lg border border-ct-border bg-ct-surface"
    />
  );
}

/* ───────────────────────────── D. Theo lộ trình ───────────────────────────── */

function XemLoTrinhV2({
  duLieu,
  c,
  nn,
  khop,
  coLoc,
  xoaLoc,
}: {
  duLieu: ChuongTrinhDaoTao;
  c: BoChu;
  nn: NgonNgu;
  khop: (m: MonChuongTrinh) => boolean;
  coLoc: boolean;
  xoaLoc: () => void;
}) {
  const kyGocMap = useMemo(() => {
    const map = new Map<number, MonChuongTrinh[]>();
    for (const n of duLieu.nam) {
      for (const k of n.ky) {
        map.set(k.so, k.mon);
      }
    }
    return map;
  }, [duLieu]);

  const nam = useMemo(
    () =>
      duLieu.nam
        .map((n) => ({
          ...n,
          ky: n.ky
            .map((k) => ({ ...k, mon: k.mon.filter(khop) }))
            .filter((k) => k.mon.length > 0 || !coLoc),
        }))
        .filter((n) => n.ky.some((k) => k.mon.length > 0)),
    [duLieu, khop, coLoc],
  );

  const moi = useMemo(() => duLieu.chuaXep.filter(khop), [duLieu, khop]);

  const tuChon = useMemo(
    () =>
      (duLieu.sapRaMat ?? [])
        .map((n) => ({ ...n, mon: n.mon.filter(khop) }))
        .filter((n) => n.mon.length > 0),
    [duLieu, khop],
  );

  const soTuChon = tuChon.reduce((t, n) => t + n.mon.length, 0);
  const soKhop =
    nam.reduce((t, n) => t + n.ky.reduce((u, k) => u + k.mon.length, 0), 0) +
    moi.length +
    soTuChon;

  const ids = useMemo(() => {
    const ds = nam.flatMap((n) => n.ky.map((k) => `ky-${k.so}`));
    if (moi.length > 0) ds.push('khoa-moi');
    if (tuChon.length > 0) ds.push('tu-chon');
    return ds;
  }, [nam, moi.length, tuChon.length]);

  const dangXem = useMucDangXem(ids);

  if (coLoc && soKhop === 0) {
    return (
      <div className="mt-8">
        <KhongCoV2 c={c} xoaLoc={xoaLoc} />
      </div>
    );
  }

  return (
    <div className="mt-4 lg:mt-8 lg:grid lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-8">
      <ThanhHocKyDesktop
        nam={nam}
        kyGocMap={kyGocMap}
        coKhoaMoi={moi.length > 0}
        soTuChon={soTuChon}
        dangXem={dangXem}
        c={c}
        nn={nn}
      />

      <div className="min-w-0">
        <ThanhHocKyMobile
          nam={nam}
          coKhoaMoi={moi.length > 0}
          soTuChon={soTuChon}
          dangXem={dangXem}
          c={c}
          nn={nn}
        />

        {coLoc && (
          <div className="mt-4 lg:mt-0">
            <DongKetQuaV2 nhan={c.khoa(soKhop)} c={c} xoaLoc={xoaLoc} />
          </div>
        )}

        {nam.map((n, namIdx) => {
          const dau = n.ky[0]?.so ?? 0;
          const cuoi = n.ky[n.ky.length - 1]?.so ?? 0;
          const nhanKy = dau === cuoi ? c.kyNgan(dau) : c.kyTu(dau, cuoi);

          return (
            <section
              key={n.so}
              aria-labelledby={`nam-${n.so}`}
              className={
                namIdx === 0
                  ? coLoc
                    ? 'mt-2'
                    : 'mt-4 lg:mt-0'
                  : 'mt-14 border-t border-ct-border pt-10'
              }
            >
              <p className="text-ct-caption uppercase tracking-[0.06em] tabular-nums text-ct-accent-text">
                {c.namNgan(n.so)} · {nhanKy}
              </p>
              <h2
                id={`nam-${n.so}`}
                className="mt-0.5 font-ct-heading text-ct-h2 font-semibold text-ct-text sm:mt-1"
              >
                {chonNgonNgu(n.ten, n.tenEn, nn)}
              </h2>
              <p className="mt-1 line-clamp-2 max-w-[68ch] text-ct-sm text-ct-text-2 sm:mt-2 sm:line-clamp-none">
                {chonNgonNgu(n.moTa, n.moTaEn, nn)}
              </p>

              {n.ky.map((k, kyIdx) => {
                const bai = k.mon.reduce((t, m) => t + m.totalLessons, 0);
                const giay = k.mon.reduce((t, m) => t + m.totalDurationSeconds, 0);
                const monGoc = kyGocMap.get(k.so) ?? k.mon;
                const coTienDo = monGoc.some((m) => m.progress != null);
                const soXong = monGoc.filter((m) => (m.progress ?? 0) >= 100).length;
                const dongTomTat = [
                  c.hocKy(k.so),
                  c.khoa(k.mon.length),
                  bai > 0 ? c.bai(bai) : '',
                  giay >= 3600 ? c.gio(giay) : '',
                  coTienDo ? c.daXongTrenTong(soXong, monGoc.length) : '',
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <article
                    key={k.so}
                    id={`ky-${k.so}`}
                    aria-labelledby={`ky-${k.so}-ten`}
                    className={cn(v2s.neo, kyIdx === 0 ? 'mt-4 sm:mt-6' : 'mt-8')}
                  >
                    <header>
                      <p className="text-ct-xs tabular-nums text-ct-text-3">{dongTomTat}</p>
                      <h3
                        id={`ky-${k.so}-ten`}
                        className="mt-0.5 font-ct-heading text-ct-h3 font-semibold text-ct-text sm:mt-1"
                      >
                        {chonNgonNgu(k.ten, k.tenEn, nn)}
                      </h3>
                      <p className="mt-1 line-clamp-2 max-w-[68ch] text-ct-sm text-ct-text-2">
                        {chonNgonNgu(k.moTa, k.moTaEn, nn)}
                      </p>
                    </header>

                    {k.mon.length > 0 && (
                      <ol className="mt-2.5 divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface sm:mt-4">
                        {k.mon.map((m, idx) => (
                          <HangKhoaV2
                            key={m.id}
                            m={m}
                            nn={nn}
                            c={c}
                            so={m.loTrinhThuTu ?? idx + 1}
                          />
                        ))}
                      </ol>
                    )}
                  </article>
                );
              })}
            </section>
          );
        })}

        {moi.length > 0 && (
          <section
            id="khoa-moi"
            aria-labelledby="khoa-moi-tieu-de"
            className={cn(
              v2s.neo,
              nam.length > 0 ? 'mt-14 border-t border-ct-border pt-10' : 'mt-4 lg:mt-0',
            )}
          >
            <h2
              id="khoa-moi-tieu-de"
              className="font-ct-heading text-ct-h2 font-semibold text-ct-text"
            >
              {c.khoaMoi}
            </h2>
            <p className="mt-2 max-w-[68ch] text-ct-sm text-ct-text-2">{c.khoaMoiMoTa}</p>
            <ul className="mt-4 divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface">
              {moi.map((m) => (
                <HangKhoaV2 key={m.id} m={m} nn={nn} c={c} so={undefined} />
              ))}
            </ul>
          </section>
        )}

        {tuChon.length > 0 && (
          <section
            id="tu-chon"
            aria-labelledby="tu-chon-tieu-de"
            className={cn(
              v2s.neo,
              nam.length > 0 || moi.length > 0
                ? 'mt-14 border-t border-ct-border pt-10'
                : 'mt-4 lg:mt-0',
            )}
          >
            <h2
              id="tu-chon-tieu-de"
              className="font-ct-heading text-ct-h2 font-semibold text-ct-text"
            >
              {c.tuChonTieuDe}
            </h2>
            <p className="mt-2 max-w-[68ch] text-ct-sm text-ct-text-2">{c.tuChonMoTa}</p>

            {tuChon.map((nhom) => (
              <div key={nhom.ma} className="mt-6">
                <div className="mb-2.5 flex items-baseline justify-between gap-4">
                  <h3 className="font-ct-heading text-ct-sm font-semibold text-ct-text">
                    {chonNgonNgu(nhom.ten, nhom.tenEn, nn)}
                  </h3>
                  <span className="shrink-0 text-ct-xs tabular-nums text-ct-text-3">
                    {c.khoa(nhom.mon.length)}
                  </span>
                </div>
                <ul className="divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface">
                  {nhom.mon.map((m) => (
                    <HangKhoaV2 key={m.id} m={m} nn={nn} c={c} so={undefined} />
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── G. Theo chuyên ngành & Tất cả ───────────────────────────── */

function XemChuyenNganhV2({
  tatCa,
  cacNganh,
  c,
  nn,
  khop,
  xoaLoc,
}: {
  tatCa: MonChuongTrinh[];
  cacNganh: { slug: string; ten: string; so: number }[];
  c: BoChu;
  nn: NgonNgu;
  khop: (m: MonChuongTrinh) => boolean;
  xoaLoc: () => void;
}) {
  const nhom = useMemo(() => {
    const thuTu = (a: MonChuongTrinh, b: MonChuongTrinh) =>
      (a.loTrinhKy ?? 99) - (b.loTrinhKy ?? 99) ||
      (a.loTrinhThuTu ?? 99) - (b.loTrinhThuTu ?? 99);
    return cacNganh
      .map((n) => ({
        ...n,
        mon: tatCa.filter((m) => (m.categorySlug ?? '') === n.slug && khop(m)).sort(thuTu),
      }))
      .filter((n) => n.mon.length > 0);
  }, [tatCa, cacNganh, khop]);

  if (nhom.length === 0) {
    return (
      <div className="mt-8">
        <KhongCoV2 c={c} xoaLoc={xoaLoc} />
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-10">
      {nhom.map((n) => (
        <section key={n.slug || '_'} aria-labelledby={`nganh-${n.slug || 'khac'}`}>
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2
              id={`nganh-${n.slug || 'khac'}`}
              className="font-ct-heading text-ct-h3 font-semibold text-ct-text"
            >
              {tenNganh(n.slug, n.ten, nn)}
            </h2>
            <span className="shrink-0 text-ct-xs tabular-nums text-ct-text-3">
              {c.khoa(n.mon.length)}
            </span>
          </div>
          <ul className={LUOI_V2}>
            {n.mon.map((m) => (
              <TheKhoaV2 key={m.id} m={m} nn={nn} c={c} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function XemTatCaV2({
  tatCa,
  c,
  nn,
  khop,
  coLoc,
  xoaLoc,
}: {
  tatCa: MonChuongTrinh[];
  c: BoChu;
  nn: NgonNgu;
  khop: (m: MonChuongTrinh) => boolean;
  coLoc: boolean;
  xoaLoc: () => void;
}) {
  const ds = useMemo(() => tatCa.filter(khop), [tatCa, khop]);
  const soSap = useMemo(() => ds.filter((m) => m.sapRaMat).length, [ds]);

  if (ds.length === 0) {
    return (
      <div className="mt-8">
        <KhongCoV2 c={c} xoaLoc={xoaLoc} />
      </div>
    );
  }

  return (
    <div className="mt-6">
      <h2 className="sr-only">{c.cheDo['tat-ca']}</h2>
      <DongKetQuaV2
        nhan={c.ketQuaTatCa(ds.length - soSap, soSap)}
        c={c}
        xoaLoc={coLoc ? xoaLoc : undefined}
      />
      <ul className={LUOI_V2}>
        {ds.map((m) => (
          <TheKhoaV2 key={m.id} m={m} nn={nn} c={c} />
        ))}
      </ul>
    </div>
  );
}

/* ───────────────────────────── H. Khung chờ ───────────────────────────── */

function KhungChoV2({ xem, c }: { xem: CheDoXem; c: BoChu }) {
  return (
    <div aria-busy="true" aria-live="polite" className="mt-5 sm:mt-8">
      <p className="sr-only">{c.dangTai}</p>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <div className="h-10 w-full rounded-ct-md bg-ct-surface-2 lg:w-80" />
        <div className="flex items-center gap-2">
          <div className="h-10 flex-1 rounded-ct-sm bg-ct-surface-2 lg:w-80 lg:flex-none" />
          <div className="h-10 w-32 rounded-ct-sm bg-ct-surface-2" />
        </div>
      </div>

      {xem === 'lo-trinh' ? (
        <div className="mt-4 lg:mt-8 lg:grid lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-8">
          <div className="hidden space-y-2 lg:block">
            <div className="mb-3 h-5 w-20 rounded-ct-xs bg-ct-surface-2" />
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-[34px] w-full rounded-ct-sm bg-ct-surface-2" />
            ))}
          </div>
          <div>
            <div className="mb-6 h-10 w-full rounded-ct-sm bg-ct-surface-2 lg:hidden" />
            <div className="h-4 w-28 rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-2 h-7 w-56 rounded-ct-sm bg-ct-surface-2" />
            <div className="mt-6 divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="grid grid-cols-[20px_96px_minmax(0,1fr)] items-center gap-3 px-3 py-2 sm:grid-cols-[24px_144px_minmax(0,1fr)_auto] sm:gap-4 sm:px-4 sm:py-1.5"
                >
                  <div className="h-4 w-4 rounded-ct-xs bg-ct-surface-2" />
                  <div className="aspect-video w-full rounded-ct-sm bg-ct-surface-2" />
                  <div className="space-y-2">
                    <div className="h-4 w-3/5 rounded-ct-xs bg-ct-surface-2" />
                    <div className="hidden h-3.5 w-4/5 rounded-ct-xs bg-ct-surface-2 sm:block" />
                    <div className="h-3 w-2/5 rounded-ct-xs bg-ct-surface-2" />
                  </div>
                  <div className="hidden h-5.5 w-16 rounded-full bg-ct-surface-2 sm:block" />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className={`mt-8 ${LUOI_V2}`}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface p-3 sm:flex sm:flex-col sm:gap-0 sm:p-0"
            >
              <div className="aspect-video rounded-ct-sm bg-ct-surface-2 sm:rounded-none" />
              <div className="space-y-2 sm:p-4">
                <div className="hidden h-3.5 w-24 rounded-ct-xs bg-ct-surface-2 sm:block" />
                <div className="h-5 w-4/5 rounded-ct-xs bg-ct-surface-2" />
                <div className="hidden h-4 w-full rounded-ct-xs bg-ct-surface-2 sm:block" />
                <div className="h-3.5 w-1/2 rounded-ct-xs bg-ct-surface-2 sm:pt-2" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
