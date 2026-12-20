'use client';

/**
 * Trang chủ "/" — CT Design v1, giai đoạn 7 (chỉ dựng khi <html> có `ui-v2`; `?ui=v1` trả nguyên trang cũ).
 *
 * Thứ tự: hero (một câu giá trị, một dòng phụ, MỘT nút chính + một nút phụ; bên phải là MÀN NỔI BẬT — sân chơi 3D + làng
 * pixel, khung hình thật, âm thanh cute — giai đoạn 7b) → [đã đăng nhập] dải "Học tiếp" → hàng số liệu đếm thật → làng
 * pixel sống → Khoá học → Academy + Lộ trình → Ngoại ngữ → Luyện tập → CT Work / AI Code → chân trang gọn.
 * Video giới thiệu CT Work / AI Code KHÔNG ở trang chủ (chủ web dặn 07/12) — ở bài "cách làm" của từng cái (VideoHauTruong).
 *
 * Luật giữ khi sửa: mọi màu qua token `--c-*` (không `dark:`, không hex), chữ ≥ 12px, một nút nền tím duy nhất mỗi màn
 * (nút chính hero), số liệu chỉ lấy từ `duLieuTrangChu.ts` — thiếu thì bỏ ô, không thay bằng 0.
 */

import { Fragment, type ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Check,
  Grid3x3,
  Infinity as InfinityIcon,
  Layers,
  Monitor,
  Route,
  Server,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
// Phosphor (21/12/2026): icon khối/thẻ vẽ duotone mang màu riêng, KHÔNG ô vuông tím (user chê "kiểu AI").
import {
  Code as PhCode, Microphone as PhMic, Timer as PhTimer, GraduationCap as PhGraduationCap, MapTrifold as PhMap,
} from '@phosphor-icons/react';
import { useTranslation } from '@/context/LocaleContext';
import { Button } from '@/components/ui/Button';
import { CHU, type NgonNgu } from '@/components/courses/chuong-trinh/chu';
import { TheKhoaV2 } from '@/components/courses/chuong-trinh/v2/TheKhoaV2';
import { cn, pickLang } from '@/lib/utils';
import { CHU_TRANG_CHU, dinhSoTC, type BoChuTC } from './chuTrangChuV2';
import type { DuLieuTrangChu } from './duLieuTrangChu';
import { useDuLieuTrangChu, useHocTiep, type MucHocTiep } from './useDuLieuTrangChu';
import ManNoiBat from './ManNoiBat';
import { VIDEO_HAU_TRUONG } from '@/components/video/hauTruong';
import LangPixelV2 from './LangPixelV2';
import { DEEP_DIVES } from '../deepDivesData';
import { getLandingCopy } from '../landingCopy';

// Chỉ icon của các lộ trình tiêu biểu (tên icon đọc từ API) — không kéo cả bảng ~60 icon của `roadmap/icons.ts`.
const ICON_LO_TRINH: Record<string, LucideIcon> = { Monitor, Server, Infinity: InfinityIcon, Layers, Sparkles, Grid3x3 };
const iconLoTrinh = (ten: string | null): LucideIcon => (ten && ICON_LO_TRINH[ten]) || Route;

const KHUNG = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const THE =
  'rounded-ct-lg border border-ct-border bg-ct-surface transition-[border-color,box-shadow] duration-[120ms] ease-ct ct-anim';
const THE_BAM = `${THE} group hover:border-ct-border-strong hover:shadow-ct-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus`;

export default function TrangChuV2({ banDau }: { banDau?: DuLieuTrangChu }) {
  const { locale } = useTranslation();
  const nn: NgonNgu = locale === 'vi' ? 'vi' : 'en';
  const c = CHU_TRANG_CHU[nn];
  const d = useDuLieuTrangChu(banDau);
  const { daDangNhap, muc } = useHocTiep();
  const ds = (n: number) => dinhSoTC(n, nn);

  return (
    <div className="bg-ct-canvas text-ct-text">
      <div className={KHUNG}>
        <Hero c={c} nn={nn} daDangNhap={daDangNhap} hocTiep={muc[0] ?? null} />

        {daDangNhap && muc.length > 0 && <DaiHocTiep c={c} nn={nn} muc={muc} />}

        <HangDuAn c={c} />

        {/* ── Làng pixel sống (lối vào từ thẻ làng ở màn nổi bật) */}
        <LangPixelV2 c={c} nn={nn} />

        {/* ── Khoá học */}
        <section aria-labelledby="tc-khoa" className="mt-16 sm:mt-20">
          <DauKhu
            id="tc-khoa"
            tieuDe={c.khoa.tieuDe}
            moTa={
              d.chuongTrinh
                ? c.khoa.moTa(ds(d.chuongTrinh.tong.khoa), ds(d.chuongTrinh.soKy))
                : c.khoa.moTaKhongSo
            }
            lienKet={{ href: '/courses', nhan: c.khoa.xemTatCa }}
          />
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {d.chuongTrinh
              ? d.chuongTrinh.noiBat.map((m) => <TheKhoaV2 key={m.id} m={m} nn={nn} c={CHU[nn]} />)
              : Array.from({ length: 4 }, (_, i) => <TheCho key={i} />)}
          </ul>
        </section>

        {/* ── Ghi chép kỹ thuật (bài dài) — 08/12/2026 đưa lại: bản v2 (07/12) lỡ bỏ khu Deep Dives của trang chủ cũ */}
        <KhuGhiChep nn={nn} locale={locale} />

        {/* ── Academy + Lộ trình */}
        <div className="mt-16 grid gap-5 sm:mt-20 lg:grid-cols-2">
          <KhuAcademy c={c} d={d} ds={ds} />
          <KhuLoTrinh c={c} d={d} ds={ds} />
        </div>

        {/* ── Ngoại ngữ */}
        <section aria-labelledby="tc-ngoai-ngu" className="mt-16 sm:mt-20">
          <DauKhu
            id="tc-ngoai-ngu"
            tieuDe={c.ngoaiNgu.tieuDe}
            moTa={c.ngoaiNgu.moTa(
              d.thongKe?.tuVung != null ? ds(d.thongKe.tuVung) : null,
              d.thongKe?.chuHan != null ? ds(d.thongKe.chuHan) : null,
            )}
            lienKet={{ href: '/language', nhan: c.ngoaiNgu.xemTatCa }}
          />
          <ul className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-5">
            <TheNgonNgu href="/language/en" kyTu="Aa" lang="en" ten={c.ngoaiNgu.tiengAnh.ten} moTa={c.ngoaiNgu.tiengAnh.moTa} />
            <TheNgonNgu href="/language/ja" kyTu="あ" lang="ja" ten={c.ngoaiNgu.tiengNhat.ten} moTa={c.ngoaiNgu.tiengNhat.moTa} />
            <TheNgonNgu href="/language/zh" kyTu="汉" lang="zh" ten={c.ngoaiNgu.tiengTrung.ten} moTa={c.ngoaiNgu.tiengTrung.moTa} />
          </ul>
        </section>

        {/* ── Luyện tập */}
        <section aria-labelledby="tc-luyen" className="mt-16 sm:mt-20">
          <DauKhu id="tc-luyen" tieuDe={c.luyen.tieuDe} moTa={c.luyen.moTa} />
          <ul className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-5">
            <TheLuyen
              href="/code-lab"
              icon={<PhCode size={30} weight="duotone" />}
              tone="#2563EB"
              ten={c.luyen.codeLab.ten}
              moTa={c.luyen.codeLab.moTa}
              so={d.thongKe?.baiTapCodeLab != null ? c.luyen.codeLab.so(ds(d.thongKe.baiTapCodeLab)) : null}
            />
            <TheLuyen
              href="/interview"
              icon={<PhMic size={30} weight="duotone" />}
              tone="#DB2777"
              ten={c.luyen.phongVan.ten}
              moTa={c.luyen.phongVan.moTa}
              so={d.thongKe?.cauPhongVan != null ? c.luyen.phongVan.so(ds(d.thongKe.cauPhongVan)) : null}
            />
            <TheLuyen
              href="/exam"
              icon={<PhTimer size={30} weight="duotone" />}
              tone="#C2410C"
              ten={c.luyen.phongThi.ten}
              moTa={c.luyen.phongThi.moTa}
              so={d.thongKe?.cauHoiThi != null ? c.luyen.phongThi.so(ds(d.thongKe.cauHoiThi)) : null}
            />
          </ul>
        </section>

        {/* ── Sản phẩm */}
        <section aria-labelledby="tc-san-pham" className="mt-16 sm:mt-20">
          <DauKhu id="tc-san-pham" tieuDe={c.sanPham.tieuDe} moTa={c.sanPham.moTa} />
          <ul className="mt-6 grid gap-3 md:grid-cols-2 md:gap-5">
            <TheSanPham
              href="/ct-work"
              logo="/logos/ct-work.svg"
              ten="CT Work"
              nhan={c.sanPham.ctWork.nhan}
              moTa={c.sanPham.ctWork.moTa}
              lienKet={c.sanPham.ctWork.lienKet}
            />
            <TheSanPham
              href="/download"
              logo="/logos/ai-code.svg"
              ten="AI Code"
              nhan={c.sanPham.aiCode.nhan}
              moTa={c.sanPham.aiCode.moTa}
              lienKet={c.sanPham.aiCode.lienKet}
            />
          </ul>
          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-sm text-ct-text-3">
            <span>{c.sanPham.videoCachLam}:</span>
            <Link href={`/tech-trends/${VIDEO_HAU_TRUONG['ct-work'].baiViet.slug}`} className={LIEN_KET_CHU}>
              CT Work
            </Link>
            <span aria-hidden="true">·</span>
            <Link href={`/tech-trends/${VIDEO_HAU_TRUONG['ai-code'].baiViet.slug}`} className={LIEN_KET_CHU}>
              AI Code
            </Link>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-sm text-ct-text-3">
            <span>{c.sanPham.app}:</span>
            <Link href="/ct-courses" className={LIEN_KET_CHU}>
              {c.sanPham.ctCourses}
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/language/app" className={LIEN_KET_CHU}>
              {c.sanPham.ctLanguage}
            </Link>
          </p>
        </section>
      </div>

      <ChanTrang c={c} />
    </div>
  );
}

const LIEN_KET_CHU =
  'ct-anim rounded-ct-xs text-ct-text-2 underline-offset-4 transition-colors duration-[120ms] hover:text-ct-text hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus';

/* ───────────────────── Ghi chép kỹ thuật (Deep Dives) ───────────────────── */

const CHU_GHI_CHEP = {
  vi: {
    tieuDe: 'Ghi chép kỹ thuật mình viết',
    moTa: 'Mỗi bài đi hết một chủ đề, viết lại từ những gì mình đã làm thật — đọc xong là có thứ chạy được trong tay.',
    docBai: 'Đọc bài',
    moNoiDung: 'Mở nội dung',
    tatCa: 'Tất cả bài viết',
  },
  en: {
    tieuDe: 'Technical notes I wrote',
    moTa: 'Each piece goes all the way through one topic, written from things I actually built — finish it and you have something working.',
    docBai: 'Read',
    moNoiDung: 'Open',
    tatCa: 'All articles',
  },
} as const;

function KhuGhiChep({ nn, locale }: { nn: NgonNgu; locale: string }) {
  const t = CHU_GHI_CHEP[nn];
  const copy = getLandingCopy(locale).deepDives;
  return (
    <section aria-labelledby="tc-ghi-chep" className="mt-16 sm:mt-20">
      <DauKhu id="tc-ghi-chep" tieuDe={t.tieuDe} moTa={t.moTa} lienKet={{ href: '/tech-trends', nhan: t.tatCa }} />
      <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {DEEP_DIVES.map((d, i) => {
          const dich = copy.items[d.title];
          const tieuDe = dich?.title ?? d.title;
          const moTa = dich?.blurb ?? d.blurb;
          const via = dich?.via ?? d.via;
          const href = d.article ? `/tech-trends/${d.article}` : d.href!;
          const noiBat = i === 0;
          return (
            <li key={d.title} className={cn('min-w-0', noiBat && 'sm:col-span-2 lg:col-span-2')}>
              <Link href={href} className={cn(THE_BAM, 'flex h-full gap-4 p-5', noiBat ? 'flex-col sm:flex-row sm:items-start sm:p-6' : 'flex-col')}>
                <span
                  className={cn(
                    'flex shrink-0 items-center justify-center rounded-ct-md border border-ct-border bg-ct-surface-2',
                    noiBat ? 'h-14 w-14' : 'h-11 w-11',
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- SVG tự phục vụ ở /public/logos (CSP img-src 'self') */}
                  <img src={`/logos/${d.logo}.svg`} alt="" aria-hidden="true" className={noiBat ? 'h-8 w-8' : 'h-6 w-6'} loading="lazy" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn(
                      'ct-anim font-ct-heading font-semibold text-ct-text transition-colors duration-[120ms] group-hover:text-ct-accent-text',
                      noiBat ? 'text-ct-h3' : 'text-ct-h4',
                    )}
                  >
                    {tieuDe}
                  </span>
                  <span className={cn('mt-1.5 text-ct-sm text-ct-text-2', noiBat ? 'line-clamp-3' : 'line-clamp-2')}>{moTa}</span>
                  <span className="mt-auto flex items-center justify-between gap-3 pt-4 text-ct-xs text-ct-text-3">
                    <span className="truncate">{via ?? ''}</span>
                    <span className="ct-anim inline-flex shrink-0 items-center gap-1 font-semibold text-ct-accent-text transition-transform duration-[120ms] group-hover:translate-x-0.5">
                      {d.article ? t.docBai : t.moNoiDung}
                      <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────────────────────────── Hero ───────────────────────────── */

function Hero({
  c,
  nn,
  daDangNhap,
  hocTiep,
}: {
  c: BoChuTC;
  nn: NgonNgu;
  daDangNhap: boolean;
  hocTiep: MucHocTiep | null;
}) {
  return (
    <section aria-labelledby="tc-hero" className="pb-12 pt-20 sm:pb-16 sm:pt-24 lg:pt-28">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_480px] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_540px] xl:gap-16">
        <div className="min-w-0">
          <p className="text-ct-caption uppercase text-ct-accent-text">{c.hero.nhan}</p>
          <h1
            id="tc-hero"
            className="mt-3 text-balance font-ct-heading text-ct-display font-bold text-ct-text"
          >
            {/* Hai vế, mỗi vế một dòng từ sm trở lên — để câu không gãy giữa cụm ("làm / ra"). */}
            <span className="sm:block">{c.hero.tieuDe[0]}</span> <span className="sm:block">{c.hero.tieuDe[1]}</span>
          </h1>
          <p className="mt-5 max-w-[60ch] text-ct-body-lg text-ct-text-2">{c.hero.phu}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            {daDangNhap ? (
              hocTiep ? (
                <>
                  <Button href={hocTiep.href} size="lg" rightIcon={<ArrowRight size={18} aria-hidden="true" />}>
                    {c.hero.hocTiep}
                  </Button>
                  <Button href="/courses" size="lg" variant="secondary">
                    {c.hero.xemKhoa}
                  </Button>
                </>
              ) : (
                <>
                  <Button href="/courses" size="lg" rightIcon={<ArrowRight size={18} aria-hidden="true" />}>
                    {c.hero.chonKhoa}
                  </Button>
                  <Button href="/roadmap" size="lg" variant="secondary">
                    {c.hero.xemLoTrinh}
                  </Button>
                </>
              )
            ) : (
              <>
                <Button href="/register" size="lg" rightIcon={<ArrowRight size={18} aria-hidden="true" />}>
                  {c.hero.batDau}
                </Button>
                <Button href="/courses" size="lg" variant="secondary">
                  {c.hero.xemKhoa}
                </Button>
              </>
            )}
          </div>

          <p className="mt-4 min-h-[1.375rem] text-ct-sm text-ct-text-3">
            {daDangNhap ? (
              hocTiep ? (
                <span className="line-clamp-1">
                  {c.hero.dangHoc(pickLang(hocTiep.ten, nn), pickLang(hocTiep.baiCuoi, nn))}
                </span>
              ) : null
            ) : (
              <>
                {c.hero.daCoTaiKhoan}{' '}
                <Link href="/login" className={cn(LIEN_KET_CHU, 'font-semibold text-ct-accent-text hover:text-ct-accent-hover')}>
                  {c.hero.dangNhap}
                </Link>
              </>
            )}
          </p>
        </div>

        <ManNoiBat c={c} />
      </div>
    </section>
  );
}

/* ───────────────────────────── Học tiếp ───────────────────────────── */

function DaiHocTiep({ c, nn, muc }: { c: BoChuTC; nn: NgonNgu; muc: MucHocTiep[] }) {
  return (
    <section aria-labelledby="tc-hoc-tiep" className="mb-12 sm:mb-16">
      <div className="flex items-center justify-between gap-4">
        <h2 id="tc-hoc-tiep" className="font-ct-heading text-ct-h3 font-semibold text-ct-text">
          {c.hocTiep.tieuDe}
        </h2>
        <LienKetMuiTen href="/my-courses" nhan={c.hocTiep.xemTatCa} />
      </div>
      <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {muc.map((m) => {
          const ten = pickLang(m.ten, nn);
          const bai = pickLang(m.baiCuoi, nn);
          return (
            <li key={m.slug} className="min-w-0">
              <Link href={m.href} className={cn(THE_BAM, 'flex h-full items-center gap-3 p-3')}>
                <span className="relative flex aspect-video w-20 shrink-0 items-center justify-center overflow-hidden rounded-ct-sm border border-ct-border bg-ct-surface-2 text-ct-text-3">
                  {m.anh ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.anh} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <BookOpen size={20} aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="ct-anim block truncate text-ct-sm font-semibold text-ct-text transition-colors duration-[120ms] group-hover:text-ct-accent-text">
                    {ten}
                  </span>
                  {bai && <span className="mt-0.5 block truncate text-ct-xs text-ct-text-3">{bai}</span>}
                  <span className="mt-2 flex items-center gap-2.5">
                    <span
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={m.phanTram}
                      aria-label={c.hocTiep.tienDoSr(ten, m.phanTram)}
                      className="h-1 flex-1 overflow-hidden rounded-full bg-ct-surface-3"
                    >
                      <span className="block h-full rounded-full bg-ct-accent" style={{ width: `${m.phanTram}%` }} />
                    </span>
                    <span className="shrink-0 text-ct-xs tabular-nums text-ct-text-2">{c.hocTiep.tienDo(m.phanTram)}</span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ─────────────── Dự án đang dựng (thay hàng số liệu — 08/12 chủ web: trang cá nhân, không khoe số khoá) ─────────────── */

function HangDuAn({ c }: { c: BoChuTC }) {
  return (
    <section aria-labelledby="tc-du-an" className="border-y border-ct-border py-8">
      <h2 id="tc-du-an" className="text-ct-caption uppercase text-ct-text-3">
        {c.duAn.nhan}
      </h2>
      <ul className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        {c.duAn.ds.map((p) => (
          <li key={p.ten}>
            <Link href={p.href} className="group block rounded-ct-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ct-focus">
              <span className="flex items-center gap-1.5 font-ct-heading text-ct-body font-semibold text-ct-text group-hover:text-ct-accent-text">
                {p.ten}
                <ArrowRight size={14} aria-hidden="true" className="opacity-0 transition-opacity group-hover:opacity-100" />
              </span>
              <span className="mt-1 block text-ct-sm text-ct-text-2">{p.moTa}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────────────────────────── Khối dùng chung ───────────────────────────── */

function DauKhu({
  id,
  tieuDe,
  moTa,
  lienKet,
}: {
  id: string;
  tieuDe: string;
  moTa: string;
  lienKet?: { href: string; nhan: string };
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
      <div className="min-w-0">
        <h2 id={id} className="font-ct-heading text-ct-h2 font-semibold text-ct-text">
          {tieuDe}
        </h2>
        <p className="mt-2 max-w-[68ch] text-ct-body text-ct-text-2">{moTa}</p>
      </div>
      {lienKet && <LienKetMuiTen href={lienKet.href} nhan={lienKet.nhan} className="shrink-0" />}
    </div>
  );
}

function LienKetMuiTen({ href, nhan, className }: { href: string; nhan: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        'group/lk ct-anim inline-flex min-h-10 items-center gap-1.5 self-start rounded-ct-xs text-ct-sm font-semibold text-ct-accent-text transition-colors duration-[120ms] hover:text-ct-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus sm:self-auto lg:min-h-0',
        className,
      )}
    >
      {nhan}
      <ArrowRight size={16} aria-hidden="true" className="ct-anim transition-transform duration-[120ms] group-hover/lk:translate-x-0.5" />
    </Link>
  );
}

function TheCho() {
  return (
    <li aria-hidden="true" className={cn(THE, 'overflow-hidden')}>
      <div className="aspect-video bg-ct-surface-2" />
      <div className="space-y-2 p-4">
        <span className="block h-3 w-1/2 rounded-ct-xs bg-ct-surface-2" />
        <span className="block h-4 w-3/4 rounded-ct-xs bg-ct-surface-2" />
        <span className="block h-3 w-full rounded-ct-xs bg-ct-surface-2" />
      </div>
    </li>
  );
}

/** Icon của khối/thẻ: duotone màu riêng (`tone`), không ô nền — 21/12/2026 thay ô vuông tím nhạt "kiểu AI". */
function OIcon({ children, className, tone = '#6D4AFF' }: { children: ReactNode; className?: string; tone?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('ct-icon-tone h-10 w-10 shrink-0 justify-start', className)}
      style={{ ['--tone' as string]: tone }}
    >
      {children}
    </span>
  );
}

/* ───────────────────────────── Academy + Lộ trình ───────────────────────────── */

function KhuAcademy({ c, d, ds }: { c: BoChuTC; d: DuLieuTrangChu; ds: (n: number) => string }) {
  return (
    <section aria-labelledby="tc-academy" className={cn(THE, 'flex flex-col p-6 sm:p-8')}>
      <div className="flex items-center gap-3">
        <OIcon tone="#6D4AFF">
          <PhGraduationCap size={30} weight="duotone" />
        </OIcon>
        <p className="text-ct-caption uppercase text-ct-text-3">{c.academy.nhan}</p>
      </div>
      <h2 id="tc-academy" className="mt-4 font-ct-heading text-ct-h3 font-semibold text-ct-text">
        {c.academy.tieuDe}
      </h2>
      <p className="mt-2 text-ct-body text-ct-text-2">
        {c.academy.moTa(d.soKyAcademy != null ? ds(d.soKyAcademy) : null)}
      </p>
      <ul className="mt-5 space-y-2.5">
        {c.academy.y.map((y) => (
          <li key={y} className="flex items-start gap-2.5 text-ct-sm text-ct-text-2">
            <Check size={16} aria-hidden="true" className="mt-[3px] shrink-0 text-ct-accent-text" />
            {y}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        <LienKetMuiTen href="/academy" nhan={c.academy.vao} />
      </div>
    </section>
  );
}

function KhuLoTrinh({ c, d, ds }: { c: BoChuTC; d: DuLieuTrangChu; ds: (n: number) => string }) {
  const lt = d.loTrinh;
  return (
    <section aria-labelledby="tc-lo-trinh" className={cn(THE, 'flex flex-col p-6 sm:p-8')}>
      <div className="flex items-center gap-3">
        <OIcon tone="#0F766E">
          <PhMap size={30} weight="duotone" />
        </OIcon>
        <p className="text-ct-caption uppercase text-ct-text-3">{c.loTrinh.nhan}</p>
      </div>
      <h2 id="tc-lo-trinh" className="mt-4 font-ct-heading text-ct-h3 font-semibold text-ct-text">
        {c.loTrinh.tieuDe}
      </h2>
      <p className="mt-2 text-ct-body text-ct-text-2">
        {lt ? c.loTrinh.moTa(ds(lt.so), ds(lt.soBuoc)) : c.loTrinh.moTaKhongSo}
      </p>
      <ul aria-label={c.loTrinh.nhanDs} className="mt-5 grid min-h-[5.5rem] grid-cols-2 gap-2 sm:grid-cols-3">
        {(lt?.noiBat ?? []).map((r) => {
          const Icon = iconLoTrinh(r.icon);
          return (
            <li key={r.slug} className="min-w-0">
              <Link
                href={`/roadmap/${r.slug}`}
                className="ct-anim flex h-10 items-center gap-2 rounded-ct-md border border-ct-border bg-ct-surface px-3 text-ct-sm font-medium text-ct-text transition-[border-color,background-color] duration-[120ms] hover:border-ct-border-strong hover:bg-ct-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
              >
                <Icon size={16} aria-hidden="true" className="shrink-0 text-ct-text-3" />
                <span className="truncate">{r.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto pt-6">
        <LienKetMuiTen href="/roadmap" nhan={c.loTrinh.xemTatCa} />
      </div>
    </section>
  );
}

/* ───────────────────────────── Thẻ khu ───────────────────────────── */

function TheNgonNgu({
  href,
  kyTu,
  lang,
  ten,
  moTa,
}: {
  href: string;
  kyTu: string;
  lang: string;
  ten: string;
  moTa: string;
}) {
  return (
    <li className="min-w-0">
      <Link href={href} className={cn(THE_BAM, 'flex h-full items-start gap-4 p-5')}>
        <span
          aria-hidden="true"
          lang={lang}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-ct-md border border-ct-border bg-ct-surface-2 font-ct-heading text-ct-h3 font-semibold text-ct-text"
        >
          {kyTu}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="ct-anim font-ct-heading text-ct-h4 font-semibold text-ct-text transition-colors duration-[120ms] group-hover:text-ct-accent-text">
            {ten}
          </h3>
          <p className="mt-1 text-ct-sm text-ct-text-2">{moTa}</p>
        </div>
      </Link>
    </li>
  );
}

function TheLuyen({
  href,
  icon,
  tone,
  ten,
  moTa,
  so,
}: {
  href: string;
  icon: ReactNode;
  tone?: string;
  ten: string;
  moTa: string;
  so: string | null;
}) {
  return (
    <li className="min-w-0">
      <Link href={href} className={cn(THE_BAM, 'ct-lift flex h-full flex-col p-5')}>
        <OIcon tone={tone}>{icon}</OIcon>
        <h3 className="ct-anim mt-4 font-ct-heading text-ct-h4 font-semibold text-ct-text transition-colors duration-[120ms] group-hover:text-ct-accent-text">
          {ten}
        </h3>
        <p className="mt-1 text-ct-sm text-ct-text-2">{moTa}</p>
        <p className="mt-auto min-h-[1.125rem] pt-4 text-ct-xs tabular-nums text-ct-text-3">{so ?? ''}</p>
      </Link>
    </li>
  );
}

function TheSanPham({
  href,
  logo,
  ten,
  nhan,
  moTa,
  lienKet,
}: {
  href: string;
  logo: string;
  ten: string;
  nhan: string;
  moTa: string;
  lienKet: string;
}) {
  return (
    <li className="min-w-0">
      <Link href={href} className={cn(THE_BAM, 'flex h-full flex-col p-6')}>
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="" width={40} height={40} loading="lazy" decoding="async" className="h-10 w-10 shrink-0 rounded-ct-md" />
          <div className="min-w-0">
            <h3 className="ct-anim font-ct-heading text-ct-h4 font-semibold text-ct-text transition-colors duration-[120ms] group-hover:text-ct-accent-text">
              {ten}
            </h3>
            <p className="text-ct-xs text-ct-text-3">{nhan}</p>
          </div>
        </div>
        <p className="mt-4 text-ct-sm text-ct-text-2">{moTa}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-ct-sm font-semibold text-ct-accent-text">
          {lienKet}
          <ArrowRight size={16} aria-hidden="true" className="ct-anim transition-transform duration-[120ms] group-hover:translate-x-0.5" />
        </span>
      </Link>
    </li>
  );
}

/* ───────────────────────────── Chân trang ───────────────────────────── */

function ChanTrang({ c }: { c: BoChuTC }) {
  const l = c.chan.lk;
  const cot: Array<[string, Array<[string, string]>]> = [
    [c.chan.nhom.hoc, [['/courses', l.khoaHoc], ['/academy', l.academy], ['/roadmap', l.loTrinh], ['/language', l.ngoaiNgu]]],
    [c.chan.nhom.luyen, [['/code-lab', l.codeLab], ['/interview', l.phongVan], ['/exam', l.phongThi], ['/ielts', l.ielts]]],
    [c.chan.nhom.sanPham, [['/ct-work', l.ctWork], ['/download', l.aiCode], ['/ai-code', l.cuongMiniCode], ['/cv', l.cv]]],
    [c.chan.nhom.cuongThai, [['/about', l.gioiThieu], ['/tech-trends', l.blog], ['/forum', l.dienDan], ['/gop-y', l.gopY]]],
  ];
  const nam = new Date().getFullYear();
  return (
    <footer className="mt-20 border-t border-ct-border bg-ct-surface sm:mt-24">
      <div className={cn(KHUNG, 'py-12')}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_repeat(4,minmax(0,1fr))] lg:gap-8">
          <div>
            <Link href="/" className="ct-anim inline-flex items-center gap-2.5 rounded-ct-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/logo-avatar-v2.jpg" alt="" width={32} height={32} loading="lazy" decoding="async" className="h-8 w-8 rounded-ct-sm object-cover" />
              <span className="font-ct-heading text-ct-h4 font-semibold text-ct-text">CuongThai</span>
            </Link>
            <p className="mt-3 max-w-[32ch] text-ct-sm text-ct-text-2">{c.chan.gioiThieu}</p>
          </div>
          <nav aria-label={c.chan.nhanNav} className="contents">
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-4">
              {cot.map(([nhom, lks]) => (
                <div key={nhom}>
                  <p className="text-ct-caption uppercase text-ct-text-3">{nhom}</p>
                  <ul className="mt-3 space-y-1">
                    {lks.map(([href, nhan]) => (
                      <li key={href}>
                        <Link href={href} className={cn(LIEN_KET_CHU, 'inline-flex min-h-9 items-center text-ct-sm lg:min-h-8')}>
                          {nhan}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-ct-border pt-6 text-ct-xs text-ct-text-3 sm:flex-row sm:items-center sm:justify-between">
          <p>{c.chan.banQuyen(nam)}</p>
          <p className="flex gap-4">
            {([['/chinh-sach-bao-mat', l.baoMat], ['/dieu-khoan-su-dung', l.dieuKhoan]] as const).map(([href, nhan], i) => (
              <Fragment key={href}>
                {i > 0 && <span aria-hidden="true">·</span>}
                <Link href={href} className={cn(LIEN_KET_CHU, 'text-ct-text-3')}>
                  {nhan}
                </Link>
              </Fragment>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
