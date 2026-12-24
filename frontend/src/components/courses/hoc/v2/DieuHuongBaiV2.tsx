'use client';

import { CheckCircle2, ChevronLeft, ChevronRight, Circle } from 'lucide-react';
import type { LessonDto } from '@/types';
import { Button } from '@/components/ui/Button';
import { cn, pickLang } from '@/lib/utils';
import { useLopHtml } from '@/hooks/useLopHtml';
import { giaiMa, type BoChuHocV2 } from './chuHocV2';
import s from './hocV2.module.css';

export interface DieuHuongBaiV2Props {
  slug: string;
  locale: 'vi' | 'en';
  h: BoChuHocV2;
  daXong: boolean;
  savingProgress: boolean;
  prevLesson: LessonDto | null;
  nextLesson: LessonDto | null;
  onChonBai: (lesson: LessonDto) => void;
  onDanhDauXong: () => void;
  /** Bài trắc nghiệm: nút chính là "Nộp bài" của đề ⇒ "Đánh dấu đã xong" lùi xuống nút phụ. */
  nutPhu?: boolean;
  /** Đang xem thử ⇒ không có tiến độ để đánh dấu: bỏ nút, "Bài tiếp" thành nút chính. */
  xemThu?: boolean;
}

/** D1: End-of-lesson navigation on desktop (`lg+`). */
export function DieuHuongBaiV2({
  slug,
  locale,
  h,
  daXong,
  savingProgress,
  prevLesson,
  nextLesson,
  onChonBai,
  onDanhDauXong,
  nutPhu = false,
  xemThu = false,
}: DieuHuongBaiV2Props) {
  const tenTruoc = prevLesson ? giaiMa(pickLang(prevLesson.title, locale)) : '';
  const tenTiep = nextLesson ? giaiMa(pickLang(nextLesson.title, locale)) : '';

  return (
    <nav
      aria-label={h.dieuHuongBai}
      className="mt-12 hidden grid-cols-[1fr_auto_1fr] items-center gap-4 border-t border-ct-border pt-6 lg:grid"
    >
      {/* Left: Previous lesson */}
      <div className="min-w-0 justify-self-start">
        {prevLesson ? (
          <button
            type="button"
            onClick={() => onChonBai(prevLesson)}
            className="ct-anim ct-focus group inline-flex min-h-[44px] max-w-full items-center gap-2.5 rounded-ct-md px-3 py-2 text-left transition-colors duration-[120ms] hover:bg-ct-surface-2"
          >
            <ChevronLeft
              size={18}
              aria-hidden="true"
              className="shrink-0 text-ct-text-3 transition-colors duration-[120ms] group-hover:text-ct-text"
            />
            <span className="min-w-0">
              <span className="block text-ct-xs text-ct-text-3">{h.nhanTruoc}</span>
              <span title={tenTruoc} className="block max-w-[260px] line-clamp-2 break-words text-ct-sm font-medium text-ct-text">
                {tenTruoc}
              </span>
            </span>
          </button>
        ) : null}
      </div>

      {/* Centre: Mark as complete (primary) OR Completed status chip */}
      <div className="justify-self-center">
        {xemThu ? null : daXong ? (
          <div
            role="status"
            className="inline-flex h-10 items-center gap-2 rounded-ct-md bg-ct-success-bg px-4 text-ct-sm font-semibold text-ct-success"
          >
            <CheckCircle2 size={16} aria-hidden="true" className="shrink-0" />
            <span>{h.daXong}</span>
          </div>
        ) : (
          <Button
            variant={nutPhu ? 'secondary' : 'primary'}
            size="md"
            loading={savingProgress}
            leftIcon={<Circle size={16} />}
            onClick={onDanhDauXong}
          >
            {h.danhDauDaXong}
          </Button>
        )}
      </div>

      {/* Right: Next lesson (primary when done, secondary when not done) OR Back to course when last & done */}
      <div className="min-w-0 justify-self-end text-right">
        {nextLesson ? (
          <div className="flex flex-col items-end">
            <Button
              variant={daXong || xemThu ? 'primary' : 'secondary'}
              size="md"
              rightIcon={<ChevronRight size={16} />}
              onClick={() => onChonBai(nextLesson)}
            >
              {h.nhanTiep}
            </Button>
            {tenTiep && (
              <span
                title={tenTiep}
                className="mt-1 block max-w-[260px] line-clamp-2 break-words text-ct-xs text-ct-text-2"
              >
                {tenTiep}
              </span>
            )}
          </div>
        ) : daXong || xemThu ? (
          <Button
            variant="secondary"
            size="md"
            href={`/courses/${slug}`}
            rightIcon={<ChevronRight size={16} />}
          >
            {h.veTrangKhoaHoc}
          </Button>
        ) : null}
      </div>
    </nav>
  );
}

/** D2: Fixed mobile bottom bar (`< lg`) above the phone tab bar. */
export function ThanhDuoiHocV2({
  slug,
  h,
  daXong,
  savingProgress,
  prevLesson,
  nextLesson,
  onChonBai,
  onDanhDauXong,
  nutPhu = false,
  xemThu = false,
}: Omit<DieuHuongBaiV2Props, 'locale'>) {
  useLopHtml('co-thanh-bai');
  return (
    <nav
      aria-label={h.dieuHuongBai}
      className={cn(
        s.thanhDuoi,
        'fixed inset-x-0 z-[55] border-t border-ct-border bg-ct-surface px-3 py-2 lg:hidden',
      )}
    >
      <div className="mx-auto flex max-w-[784px] items-center gap-2">
        <Button
          variant="ghost"
          size="md"
          disabled={!prevLesson}
          aria-label={h.baiTruoc}
          onClick={() => prevLesson && onChonBai(prevLesson)}
          className="w-10 shrink-0 px-0"
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </Button>

        {!daXong && !xemThu ? (
          <Button
            variant={nutPhu ? 'secondary' : 'primary'}
            size="md"
            loading={savingProgress}
            leftIcon={<Circle size={16} />}
            onClick={onDanhDauXong}
            className="min-w-0 flex-1"
          >
            <span className="truncate">{h.danhDauDaXong}</span>
          </Button>
        ) : nextLesson ? (
          <Button
            variant="primary"
            size="md"
            rightIcon={<ChevronRight size={16} />}
            onClick={() => onChonBai(nextLesson)}
            className="min-w-0 flex-1"
          >
            <span className="truncate">{h.nhanTiep}</span>
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="md"
            href={`/courses/${slug}`}
            className="min-w-0 flex-1"
          >
            <span className="truncate">{h.veKhoaHocNgan}</span>
          </Button>
        )}

        <Button
          variant="ghost"
          size="md"
          disabled={!nextLesson}
          aria-label={h.baiTiep}
          onClick={() => nextLesson && onChonBai(nextLesson)}
          className="w-10 shrink-0 px-0"
        >
          <ChevronRight size={20} aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
