'use client';

import { danhSoChuong, demBai } from '@/lib/danhSoChuong';
import { tachSo } from '@/lib/roadmapKhoa';
import { danhSoBai } from '@/lib/soDoHoc';
import { useEffect, useId, useRef, type RefObject } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileCheck2,
  FileText,
  FlaskConical,
  FolderOpen,
  ListChecks,
  Lock,
  PenLine,
  PlayCircle,
} from 'lucide-react';
import type { CourseSection, LessonDto } from '@/types';
import { cn, pickLang } from '@/lib/utils';
import {
  giaiMa,
  loaiBai,
  thoiLuongVideo,
  type BoChuHocV2,
  type LoaiBaiHocV2,
  type NgonNgu,
} from './chuHocV2';
import { gioPhut } from '@/lib/thoiLuongKhoa';
import { laBaiCongCu } from '@/lib/boCongCu';

export interface MucLucHocV2Props {
  sections: CourseSection[];
  locale: 'vi' | 'en';
  nn: NgonNgu;
  h: BoChuHocV2;
  currentLessonId: number | null;
  soBaiXong: number;
  tongBai: number;
  overallProgress: number;
  xemThu?: boolean;
  isCompleted: (lessonId: number) => boolean;
  lessonDuration: (lesson: { id: number; videoDurationSeconds?: number }) => number;
  sectionDuration: (section: { totalDurationSeconds?: number }) => number;
  expandedSections: Set<number>;
  toggleSection: (id: number) => void;
  onChonBai: (lesson: LessonDto) => void;
  soTaiLieuKhoa: number;
  onMoThuVien: () => void;
  khungCuonRef: RefObject<HTMLElement>;
  trongDrawer?: boolean;
}

export function MucLucHocV2({
  sections,
  locale,
  nn,
  h,
  currentLessonId,
  soBaiXong,
  tongBai,
  overallProgress,
  xemThu = false,
  isCompleted,
  lessonDuration,
  sectionDuration,
  expandedSections,
  toggleSection,
  onChonBai,
  soTaiLieuKhoa,
  onMoThuVien,
  khungCuonRef,
  trongDrawer = false,
}: MucLucHocV2Props) {
  const tienToId = useId();
  const daCuonBaiRef = useRef<number | null>(null);
  const phanTram = Math.max(0, Math.min(100, overallProgress));

  // Cùng phép đánh số với trang khoá và sơ đồ khoá: mục không ghi số trong tên ("Progress Test 1") thì không mang số (WEB-66).
  const chuongs = danhSoChuong(sections.map((s) => ({ ten: giaiMa(pickLang(s.title, locale)), bai: s.lessons })), nn);

  // Keep the current lesson in view inside the sidebar/drawer scroll container ONLY (never scroll the page).
  useEffect(() => {
    if (currentLessonId == null || daCuonBaiRef.current === currentLessonId) return;
    const container = khungCuonRef.current;
    if (!container) return;
    const el = container.querySelector<HTMLElement>('[data-bai-dang-hoc="1"]');
    if (!el) return;
    daCuonBaiRef.current = currentLessonId;
    // KH-04: đo theo khung cuộn. `offsetTop` tính từ <ol> của CHƯƠNG (position: relative) nên bài ở chương 7 ra số rất nhỏ.
    container.scrollTop += el.getBoundingClientRect().top - container.getBoundingClientRect().top - container.clientHeight / 3;
  }, [currentLessonId, expandedSections, khungCuonRef]);

  const nhanKieuBai = (kieu: LoaiBaiHocV2, thamKhao?: boolean): string => {
    switch (kieu) {
      case 'quiz':
        return h.loaiTracNghiem;
      case 'bai-tap':
        return h.loaiBaiTap;
      case 'dap-an':
        return h.loaiDapAn;
      case 'lab':
        return h.loaiThucHanh;
      case 'video':
        return thamKhao ? h.loaiVideoThamKhao : h.loaiVideo;
      case 'doc':
      default:
        return h.loaiBaiDoc;
    }
  };

  const bieuTuongBai = (lesson: LessonDto, tenBai: string, giay: number, dangMo: boolean) => {
    const xong = isCompleted(lesson.id);
    if (xong) {
      return (
        <>
          <CheckCircle2
            size={16}
            aria-hidden="true"
            className="absolute left-5 top-3 shrink-0 text-ct-success"
          />
          <span className="sr-only">{h.daXong}</span>
        </>
      );
    }

    const kieu = loaiBai(
      {
        ...lesson,
        videoDurationSeconds: Math.max(lesson.videoDurationSeconds || 0, giay),
      },
      tenBai,
    );
    const mau = cn(
      'absolute left-5 top-3 shrink-0',
      dangMo ? 'text-ct-accent-text' : 'text-ct-text-3',
    );

    const Icon =
      kieu === 'quiz'
        ? ListChecks
        : kieu === 'bai-tap'
          ? PenLine
          : kieu === 'dap-an'
            ? FileCheck2
            : kieu === 'lab'
              ? FlaskConical
              : kieu === 'video'
                ? PlayCircle
                : FileText;

    return (
      <>
        <Icon size={16} aria-hidden="true" className={mau} />
        <span className="sr-only">{nhanKieuBai(kieu, lesson.chiThamKhao)}</span>
      </>
    );
  };

  return (
    <nav aria-label={h.noiDungKhoaHoc}>
      {/* 1. Sticky summary header */}
      <div className="sticky top-0 z-[1] bg-ct-surface px-4 pb-3 pt-4">
        {!trongDrawer && (
          <p className="text-ct-sm font-semibold text-ct-text">{h.noiDungKhoaHoc}</p>
        )}
        <p className={cn(!trongDrawer && 'mt-0.5', 'text-ct-xs tabular-nums text-ct-text-3')}>
          {xemThu
            ? h.tomTatHocThu(sections.reduce((t, s) => t + (s.lessons ?? []).filter((l) => l.isFreePreview).length, 0))
            : h.tomTatTienDo(soBaiXong, tongBai, phanTram)}
        </p>
        <div
          role="progressbar"
          aria-label={h.tienDoKhoa}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={phanTram}
          className={cn('mt-2 h-1 overflow-hidden rounded-full bg-ct-surface-3', xemThu && 'hidden')}
        >
          <div
            className="ct-anim h-full rounded-full bg-ct-accent transition-[width] duration-[200ms] ease-ct"
            style={{ width: `${phanTram}%` }}
          />
        </div>
      </div>

      {/* 2. Course documents row */}
      <button
        type="button"
        onClick={onMoThuVien}
        className={cn('ct-anim mx-3 mb-2 flex min-h-[44px] w-[calc(100%-24px)] items-center gap-3 rounded-ct-md border border-ct-border px-3 py-2.5 text-left text-ct-sm transition-colors duration-[120ms] hover:bg-ct-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus', xemThu && 'hidden')}
      >
        <FolderOpen size={16} aria-hidden="true" className="shrink-0 text-ct-text-3" />
        <span className="min-w-0 flex-1 truncate text-ct-text">{h.taiLieuKhoaHoc}</span>
        {soTaiLieuKhoa > 0 && (
          <span className="shrink-0 text-ct-xs tabular-nums text-ct-text-3">
            {soTaiLieuKhoa.toLocaleString(nn === 'en' ? 'en-US' : 'vi-VN')}
          </span>
        )}
        <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-ct-text-3" />
      </button>

      {/* 3. Chapters & lessons */}
      {sections.length > 0 && (
        <ol className="divide-y divide-ct-border border-t border-ct-border">
          {sections.map((section, idx) => {
            const { so: soChuong, nhan: nhanChuong, ten } = chuongs[idx];
            const mo = expandedSections.has(section.id);
            const baiChuong = section.lessons ?? [];
            const baiTinh = baiChuong.filter((l) => !laBaiCongCu(l)); // bài Bộ công cụ không tính tiến độ
            const soBaiChuong = demBai(baiChuong) || section.lessonCount || 0;
            const soXongChuong = baiTinh.filter((l) => isCompleted(l.id)).length;
            const xongChuong = baiTinh.length > 0 && soXongChuong === baiTinh.length;
            const panelId = `${tienToId}-chuong-${section.id}`;

            const tenChuongGoc = giaiMa(pickLang(section.title, locale));
            const gioChuong = gioPhut(sectionDuration(section), nn);
            // KH-16: bài quên ghi số lấy số theo vị trí (cùng hàm với sơ đồ khoá) — đủ chắc mới đánh, không thì để nguyên.
            const soGoc = mo ? baiChuong.map((l) => tachSo(giaiMa(pickLang(l.title, locale))).so) : [];
            // Bài Bộ công cụ không mang số: bỏ nó ra khi đánh số theo vị trí, kẻo số các bài sau nhảy một nấc.
            const soTinh = mo ? danhSoBai(tenChuongGoc, soGoc.filter((_, i) => !laBaiCongCu(baiChuong[i]))) : [];
            const soBai = mo ? (() => { let j = 0; return baiChuong.map((l) => (laBaiCongCu(l) ? null : soTinh[j++] ?? null)); })() : [];

            return (
              <li key={section.id}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={mo}
                    aria-controls={panelId}
                    onClick={() => toggleSection(section.id)}
                    className={cn(
                      'ct-anim flex min-h-[52px] w-full items-start gap-3 px-4 py-3.5 text-left transition-colors duration-[120ms] hover:bg-ct-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ct-focus',
                      mo && 'bg-ct-surface-2',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-ct-sm border text-ct-xs font-semibold tabular-nums',
                        xongChuong
                          ? 'border-transparent bg-ct-success-bg text-ct-success'
                          : mo
                            ? 'border-transparent bg-ct-accent text-white'
                            : 'border-ct-border-strong text-ct-text-2',
                      )}
                    >
                      {xongChuong ? <Check size={12} /> : soChuong ?? '–'}
                    </span>

                    <span className="flex min-w-0 flex-1 flex-col">
                      {/* 12/12/2026: chương và bài từng cùng cỡ chữ, cùng màu ⇒ khó phân biệt. Chương: nhãn
                          "CHƯƠNG n" màu nhấn + tên đậm, đậm màu; bài: chữ nhỏ hơn, nhạt hơn, thụt vào sau một vạch dọc. */}
                      <span className="flex flex-wrap items-baseline gap-x-2 text-xs">
                        <span className="font-semibold uppercase tracking-[0.08em] text-ct-accent-text">
                          {nhanChuong}
                        </span>
                        {gioChuong && <span className="tabular-nums text-ct-text-3">{gioChuong}</span>}
                      </span>
                      <span className="break-words text-ct-sm font-semibold leading-snug text-ct-text">
                        {ten}
                      </span>
                    </span>

                    <span className="mt-0.5 flex shrink-0 items-center gap-1.5 text-ct-xs tabular-nums text-ct-text-3">
                      {soBaiChuong > 0 && <span>{xemThu ? soBaiChuong : `${soXongChuong}/${soBaiChuong}`}</span>}
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className={cn(
                          'shrink-0 text-ct-text-3 transition-transform duration-[120ms] motion-reduce:transition-none',
                          mo && 'rotate-180',
                        )}
                      />
                    </span>
                  </button>
                </h3>

                {mo && baiChuong.length > 0 && (
                  <ol id={panelId} className="relative pb-1 before:absolute before:bottom-2 before:left-[29px] before:top-0 before:w-px before:bg-ct-border-strong before:content-['']">
                    {baiChuong.map((lesson, viTriBai) => {
                      const dangMo = currentLessonId === lesson.id;
                      const tenBai = giaiMa(pickLang(lesson.title, locale));
                      const giay = lessonDuration(lesson);
                      const nhanThoiLuong = giay > 0 ? thoiLuongVideo(giay, nn) : '';

                      return (
                        <li key={lesson.id}>
                          <button
                            type="button"
                            data-bai-dang-hoc={dangMo ? '1' : undefined}
                            aria-current={dangMo ? 'true' : undefined}
                            onClick={() => onChonBai(lesson)}
                            className={cn(
                              'ct-anim relative flex min-h-[40px] w-full items-start gap-2.5 py-2 pl-[44px] pr-4 text-left text-[13px] leading-snug transition-colors duration-[120ms] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ct-focus',
                              dangMo
                                ? 'bg-ct-accent-soft font-medium text-ct-text shadow-[inset_3px_0_0_var(--c-accent)]'
                                : 'hover:bg-ct-surface-2',
                            )}
                          >
                            {bieuTuongBai(lesson, tenBai, giay, dangMo)}

                            <span
                              className={cn(
                                'min-w-0 flex-1 break-words',
                                dangMo ? 'font-semibold text-ct-accent' : 'font-normal text-ct-text-2',
                              )}
                            >
                              {soBai[viTriBai] && soBai[viTriBai] !== soGoc[viTriBai] ? `${soBai[viTriBai]} — ${tenBai}` : tenBai}
                            </span>

                            {nhanThoiLuong && (
                              <span className="mt-0.5 shrink-0 text-ct-xs tabular-nums text-ct-text-3">
                                {nhanThoiLuong}
                              </span>
                            )}
                            {xemThu && !lesson.isFreePreview && (
                              <Lock size={14} role="img" aria-hidden={false} aria-label={h.baiKhoa} className="mt-0.5 shrink-0 text-ct-text-3" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </nav>
  );
}
