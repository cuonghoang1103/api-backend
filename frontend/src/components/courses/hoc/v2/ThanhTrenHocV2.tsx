'use client';

import type { RefObject } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  ListTree,
  Map as MapIcon,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import type { LessonDto } from '@/types';
import { Button } from '@/components/ui/Button';
import NutTiengNen from '@/components/tieng-nen/NutTiengNen';
import { cn, pickLang } from '@/lib/utils';
import { giaiMa, type BoChuHocV2 } from './chuHocV2';
import s from './hocV2.module.css';

export interface ThanhTrenHocV2Props {
  slug: string;
  tenKhoa: string;
  locale: 'vi' | 'en';
  setLocale: (locale: 'vi' | 'en') => void;
  h: BoChuHocV2;
  overallProgress: number;
  xemThu?: boolean;
  prevLesson: LessonDto | null;
  nextLesson: LessonDto | null;
  onChonBai: (lesson: LessonDto) => void;
  moMucLuc: boolean;
  drawerId: string;
  nutMoMucLucRef: RefObject<HTMLButtonElement>;
  onMoMucLuc: () => void;
  anMucLuc: boolean;
  onDoiAnMucLuc: () => void;
  onMoSoDo: () => void;
  coSoDo: boolean;
}

export function ThanhTrenHocV2({
  slug,
  tenKhoa,
  locale,
  setLocale,
  h,
  overallProgress,
  xemThu = false,
  prevLesson,
  nextLesson,
  onChonBai,
  moMucLuc,
  drawerId,
  nutMoMucLucRef,
  onMoMucLuc,
  anMucLuc,
  onDoiAnMucLuc,
  onMoSoDo,
  coSoDo,
}: ThanhTrenHocV2Props) {
  const phanTram = Math.max(0, Math.min(100, overallProgress));
  const tenTruoc = prevLesson ? giaiMa(pickLang(prevLesson.title, locale)) : '';
  const tenTiep = nextLesson ? giaiMa(pickLang(nextLesson.title, locale)) : '';
  const nhanAnHien = anMucLuc ? h.hienMucLuc : h.anMucLuc;

  return (
    <header className={cn(s.thanhTren, 'sticky z-30 h-14 border-b border-ct-border bg-ct-surface')}>
      <div className="mx-auto flex h-full items-center gap-2 px-2 sm:px-4">
        {/* 1. Mobile drawer button */}
        <Button
          ref={nutMoMucLucRef}
          variant="ghost"
          size="md"
          leftIcon={<ListTree size={20} />}
          aria-expanded={moMucLuc}
          aria-controls={drawerId}
          aria-label={h.mucLuc}
          onClick={onMoMucLuc}
          className="shrink-0 px-2.5 sm:px-3 lg:hidden"
        >
          <span className="hidden sm:inline">{h.mucLuc}</span>
        </Button>

        {/* 2. Desktop sidebar collapse button */}
        <Button
          variant="ghost"
          size="md"
          aria-pressed={anMucLuc}
          aria-label={nhanAnHien}
          title={nhanAnHien}
          onClick={onDoiAnMucLuc}
          className="hidden w-10 shrink-0 px-0 lg:inline-flex"
        >
          {anMucLuc ? (
            <PanelLeftOpen size={20} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={20} aria-hidden="true" />
          )}
        </Button>

        {/* 3. Course title + progress */}
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 sm:flex-row sm:items-center sm:justify-start sm:gap-3">
          <Link
            href={`/courses/${slug}`}
            className="ct-anim ct-focus truncate rounded-ct-xs text-ct-sm font-semibold text-ct-text transition-colors duration-[120ms] hover:text-ct-accent-text"
          >
            {tenKhoa}
          </Link>

          <div className={cn('flex shrink-0 items-center gap-2', xemThu && 'hidden')}>
            <div
              role="progressbar"
              aria-label={h.tienDoKhoa}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={phanTram}
              className="h-1 w-24 overflow-hidden rounded-full bg-ct-surface-3"
            >
              <div
                className="ct-anim h-full rounded-full bg-ct-accent transition-[width] duration-[200ms] ease-ct"
                style={{ width: `${phanTram}%` }}
              />
            </div>
            <span className="text-ct-xs tabular-nums text-ct-text-3">
              <span className="md:hidden">{h.phanTramNgan(phanTram)}</span>
              <span className="hidden md:inline">{h.phanTramHoanThanh(phanTram)}</span>
            </span>
          </div>
        </div>

        {/* 4. Desktop prev / next lesson buttons */}
        <div className="hidden items-center gap-1 lg:flex">
          <Button
            variant="ghost"
            size="md"
            disabled={!prevLesson}
            aria-label={h.baiTruoc}
            title={tenTruoc ? `${h.baiTruoc}: ${tenTruoc}` : h.baiTruoc}
            onClick={() => prevLesson && onChonBai(prevLesson)}
            className="w-10 px-0"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="md"
            disabled={!nextLesson}
            aria-label={h.baiTiep}
            title={tenTiep ? `${h.baiTiep}: ${tenTiep}` : h.baiTiep}
            onClick={() => nextLesson && onChonBai(nextLesson)}
            className="w-10 px-0"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </Button>
        </div>

        {/* 5. Course map */}
        {coSoDo && (
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<MapIcon size={16} />}
            aria-label={h.soDoKhoaHoc}
            title={h.soDoKhoaHoc}
            onClick={onMoSoDo}
            className="shrink-0 max-xl:w-10 max-xl:px-0 max-lg:h-10"
          >
            <span className="hidden xl:inline">{h.soDoKhoaHoc}</span>
          </Button>
        )}

        {/* Tiếng nền + đồng hồ học (22/12/2026): mọi người, kể cả đang xem thử. */}
        <NutTiengNen
          lang={locale}
          coIcon={20}
          className="ct-anim ct-focus ct-press inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-ct-md text-ct-text hover:bg-ct-surface-2"
        />

        {/* 6. Language segmented switch */}
        <div
          role="group"
          aria-label={h.ngonNguHienThi}
          className="hidden shrink-0 items-center rounded-ct-sm bg-ct-surface-2 p-0.5 sm:inline-flex"
        >
          {(['en', 'vi'] as const).map((lang) => {
            const active = locale === lang;
            return (
              <button
                key={lang}
                type="button"
                aria-pressed={active}
                onClick={() => setLocale(lang)}
                className={cn(
                  'ct-anim ct-focus h-7 rounded-ct-xs px-2 text-ct-xs font-semibold transition-colors duration-[120ms]',
                  active
                    ? 'bg-ct-surface text-ct-text shadow-ct-1'
                    : 'text-ct-text-3 hover:text-ct-text',
                )}
              >
                {lang === 'en' ? h.nhanNgonNguEn : h.nhanNgonNguVi}
              </button>
            );
          })}
        </div>

        {/* 7. Exit button */}
        <Button
          variant="ghost"
          size="md"
          href={`/courses/${slug}`}
          aria-label={h.thoatBaiHoc}
          title={h.thoatBaiHoc}
          className="w-10 shrink-0 px-0"
        >
          <X size={20} aria-hidden="true" />
        </Button>
      </div>
    </header>
  );
}
