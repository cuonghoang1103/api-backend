'use client';

import { boBaiCongCu, laBaiCongCu } from '@/lib/boCongCu';
import { useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  CirclePlay as PlayCircle,
  FileText,
  FlaskConical,
  ListChecks,
  Lock,
  Map as MapIcon,
  MessageSquarePlus,
} from 'lucide-react';
import type { Course, CourseSection, LessonDto } from '@/types';
import { CHU_GOP_Y } from '@/lib/gopYKhoa';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import SoDoKhoa from '@/components/courses/so-do/SoDoKhoa';
import { laChuongDeCuong } from '@/lib/hocNhanh';
import { cn, pickLang } from '@/lib/utils';
import type { BoChu, NgonNgu } from '@/components/courses/chuong-trinh/chu';
import type { CHU_KHOA } from '@/components/courses/chuong-trinh/chuKhoa';
import {
  giaiMa,
  tachSoChuong,
  thoiLuongVideo,
  type BoChuKhoaV2,
} from './chuKhoaV2';
import v2s from './v2.module.css';
import { chuTongVideo, gioPhut } from '@/lib/thoiLuongKhoa';

export interface MucLucV2Props {
  course: Course;
  locale: 'vi' | 'en';
  nn: NgonNgu;
  t: (typeof CHU_KHOA)[NgonNgu];
  c: BoChu;
  k: BoChuKhoaV2;
  sections: CourseSection[];
  soChuong: number;
  soBai: number;
  giayVideo: number;
  sapRaMat: boolean;
  coQuyenHoc: boolean;
  tienDo: number;
  isAuthenticated: boolean;
  baiXong: Set<number>;
  laBaiXong: (id: number) => boolean;
  expandedSections: Set<number>;
  setExpandedSections: Dispatch<SetStateAction<Set<number>>>;
  toggleSection: (id: number) => void;
  duongBai: (lessonId?: number) => string;
  soGopY: number | null;
  requirementsList: string[];
  whatYouLearnList: string[];
  onMoBaiSoDo: (lessonId: number) => void;
  khoiDauPhu?: ReactNode;
  className?: string;
}

export function MucLucV2({
  course,
  locale,
  nn,
  t,
  c,
  k,
  sections,
  soChuong,
  soBai,
  giayVideo,
  sapRaMat,
  coQuyenHoc,
  tienDo,
  isAuthenticated,
  baiXong,
  laBaiXong,
  expandedSections,
  setExpandedSections,
  toggleSection,
  duongBai,
  soGopY,
  requirementsList,
  whatYouLearnList,
  onMoBaiSoDo,
  khoiDauPhu,
  className,
}: MucLucV2Props) {
  const [moSoDo, setMoSoDo] = useState(false);
  const daMoChuongTiepRef = useRef<number | null>(null);

  useEffect(() => {
    if (daMoChuongTiepRef.current === course.id) return;
    if (!course.isEnrolled || sections.length === 0) return;
    if (tienDo > 0 && baiXong.size === 0) return;

    daMoChuongTiepRef.current = course.id;
    const chuongTiep = sections.find((sec) =>
      (sec.lessons ?? []).some((l) => !laBaiCongCu(l) && !baiXong.has(l.id)),
    );
    if (!chuongTiep) return;
    setExpandedSections((prev) => {
      if (prev.has(chuongTiep.id)) return prev;
      const next = new Set(prev);
      next.add(chuongTiep.id);
      return next;
    });
  }, [course.id, course.isEnrolled, sections, tienDo, baiXong, setExpandedSections]);

  const laHocThu = (id: number) =>
    !course.isEnrolled && sections.some((sec) => sec.lessons?.some((l) => l.id === id && l.isFreePreview));

  const moTatCa = expandedSections.size < sections.length;
  // Số chương: dùng số trong tiền tố tiêu đề ("Chương 3 — …") chỉ khi MỌI chương đều có; lẫn lộn (môn Academy có cả
  // "📚 Tài liệu", "Section 0", "Chương 1"…) ⇒ đánh số liên tục để không ra dãy 0, 2, 3 … 20, 1, 2.
  const soTuTieuDe = sections.map((sec) => tachSoChuong(giaiMa(pickLang(sec.title, locale))).so);
  const moiChuongCoSo = soTuTieuDe.every((so) => so != null);
  const batDauTu = soTuTieuDe[0] === 0 ? 0 : 1;
  const gioSub = sapRaMat ? '' : chuTongVideo(course.thoiLuong ?? { giay: giayVideo, soVideo: 0, soDaDo: 0 }, nn);
  const soDaXong =
    baiXong.size > 0
      ? baiXong.size
      : tienDo > 0 && soBai > 0
        ? Math.round((tienDo / 100) * soBai)
        : 0;

  const dongPhu = [
    soChuong > 0 ? t.soChuong(soChuong) : '',
    soBai > 0 ? (sapRaMat ? t.soBaiDuKien(soBai) : t.soBai(soBai)) : '',
    gioSub,
    course.isEnrolled && !sapRaMat && soBai > 0 ? c.daXongTrenTong(soDaXong, soBai) : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const bieuTuongBai = (lesson: LessonDto, tenBai: string) => {
    if (!sapRaMat && baiXong.has(lesson.id)) {
      return (
        <CheckCircle2
          size={16}
          role="img"
          aria-hidden={false}
          aria-label={k.daXongBai}
          className="shrink-0 text-ct-success"
        />
      );
    }
    if (sapRaMat) {
      return (
        <span
          aria-hidden="true"
          className="mx-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ct-border-strong"
        />
      );
    }
    if (lesson.lessonType === 'QUIZ') {
      return (
        <ListChecks
          size={16}
          role="img"
          aria-hidden={false}
          aria-label={t.quizNgan}
          className="shrink-0 text-ct-text-3"
        />
      );
    }
    if (lesson.lessonType === 'EXERCISE' || /^lab\b/i.test(tenBai.trim())) {
      return (
        <FlaskConical
          size={16}
          role="img"
          aria-hidden={false}
          aria-label={k.thucHanh}
          className="shrink-0 text-ct-text-3"
        />
      );
    }
    if (lesson.coVideo ?? lesson.videoDurationSeconds > 0) {
      return (
        <PlayCircle
          size={16}
          role="img"
          aria-hidden={false}
          aria-label={t.videoNgan}
          className="shrink-0 text-ct-text-3"
        />
      );
    }
    return (
      <FileText
        size={16}
        role="img"
        aria-hidden={false}
        aria-label={t.baiDoc}
        className="shrink-0 text-ct-text-3"
      />
    );
  };

  return (
    <section
      id="noi-dung"
      aria-labelledby="noi-dung-tieu-de"
      className={cn(v2s.neo, className)}
    >
      {khoiDauPhu}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="noi-dung-tieu-de" className="text-ct-h3 font-semibold text-ct-text">
            {k.noiDungKhoaHoc}
          </h2>
          {dongPhu && (
            <p className="mt-1 text-ct-sm tabular-nums text-ct-text-3">{dongPhu}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!sapRaMat && sections.length > 0 && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<MapIcon size={16} />}
              onClick={() => setMoSoDo(true)}
              className="hidden md:inline-flex"
            >
              {k.soDoKhoaHoc}
            </Button>
          )}
          {sections.length > 1 && (
            <Button
              variant="ghost"
              size="sm"
              aria-expanded={!moTatCa}
              onClick={() =>
                setExpandedSections(
                  moTatCa ? new Set(sections.map((sec) => sec.id)) : new Set(),
                )
              }
              className="max-lg:min-h-10"
            >
              {moTatCa ? t.moTatCa : t.thuGon}
            </Button>
          )}
        </div>
      </div>

      {sections.length > 0 && (
        <ol className="mt-5 divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface">
          {sections.map((section, idx) => {
            const mo = expandedSections.has(section.id);
            const baiChuong = section.lessons ?? [];
            const baiTinh = baiChuong.filter((l) => !laBaiCongCu(l));
            const soBaiChuong = baiTinh.length || section.lessonCount || 0;
            const giayChuong =
              section.totalDurationSeconds ||
              baiChuong.reduce((tg, l) => tg + (l.videoDurationSeconds || 0), 0);
            const tlChuong = !sapRaMat ? gioPhut(giayChuong, nn) : '';
            const locked = Boolean(section.isLocked && !course.hasPaidAccess && !course.isAdmin);
            const panelId = `chuong-v2-${section.id}`;

            const tenGoc = giaiMa(pickLang(section.title, locale));
            const { so, ten } = tachSoChuong(tenGoc);
            const soHienThi = moiChuongCoSo && so != null ? so : idx + batDauTu;

            const soXongChuong = baiTinh.filter((l) => baiXong.has(l.id)).length;
            const xongChuong = Boolean(
              course.isEnrolled && !sapRaMat && baiTinh.length > 0 && soXongChuong === baiTinh.length,
            );

            return (
              <li key={section.id}>
                <h3>
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    aria-expanded={mo}
                    aria-controls={panelId}
                    className="ct-anim flex min-h-[56px] w-full items-center gap-3 px-4 py-3.5 text-left transition-colors duration-[120ms] hover:bg-ct-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ct-focus"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'grid h-7 w-7 shrink-0 place-items-center rounded-ct-xs border text-ct-xs font-semibold tabular-nums',
                        xongChuong
                          ? 'border-transparent bg-ct-success-bg text-ct-success'
                          : 'border-ct-border-strong text-ct-text-3',
                      )}
                    >
                      {xongChuong ? <Check size={14} /> : soHienThi}
                    </span>

                    <span className="min-w-0 flex-1 break-words text-ct-body font-medium text-ct-text">
                      {laChuongDeCuong(section.lessons ?? []) && <span className="mr-2 text-ct-sm font-normal text-ct-text-3">{nn === 'en' ? 'Syllabus' : 'Đề cương'}</span>}
                      {ten}
                    </span>

                    <span className="flex shrink-0 flex-wrap items-center justify-end gap-x-1 whitespace-nowrap text-ct-xs tabular-nums text-ct-text-3 max-sm:max-w-[6.5rem]">
                      {soBaiChuong > 0 && (
                        <span>
                          {course.isEnrolled && !sapRaMat && baiChuong.length > 0
                            ? `${soXongChuong}/${soBaiChuong}`
                            : t.soBai(soBaiChuong)}
                        </span>
                      )}
                      {tlChuong && (
                        <span>
                          {soBaiChuong > 0 && <span className="hidden sm:inline">· </span>}
                          {tlChuong}
                        </span>
                      )}
                      {locked && (
                        <Lock
                          size={14}
                          role="img"
                          aria-hidden={false}
                          aria-label={t.khoa}
                          className="shrink-0"
                        />
                      )}
                    </span>

                    <ChevronDown
                      size={16}
                      aria-hidden="true"
                      className={cn(
                        'shrink-0 text-ct-text-3 transition-transform duration-[120ms] motion-reduce:transition-none',
                        mo && 'rotate-180',
                      )}
                    />
                  </button>
                </h3>

                {mo && baiChuong.length > 0 && (
                  <ol
                    id={panelId}
                    className="divide-y divide-ct-border border-t border-ct-border bg-ct-canvas"
                  >
                    {baiChuong.map((lesson) => {
                      const tenBai = giaiMa(pickLang(lesson.title, locale));
                      const hocThu = Boolean(!sapRaMat && lesson.isFreePreview && !course.isEnrolled);
                      const moDuoc = (coQuyenHoc && !locked && !sapRaMat) || hocThu;
                      const thoiLuongBai =
                        sapRaMat
                          ? ''
                          : lesson.videoDurationSeconds > 0
                            ? thoiLuongVideo(lesson.videoDurationSeconds, nn)
                            : lesson.chiThamKhao && lesson.lessonType !== 'QUIZ'
                              ? t.videoThamKhao
                              : '';

                      const noiDung = (
                        <>
                          {bieuTuongBai(lesson, tenBai)}
                          <span
                            className={cn(
                              'min-w-0 flex-1 break-words',
                              sapRaMat ? 'text-ct-text-2' : 'text-ct-text',
                              moDuoc &&
                                'ct-anim transition-colors duration-[120ms] group-hover:text-ct-accent-text',
                            )}
                          >
                            {tenBai}
                          </span>
                          {(hocThu || thoiLuongBai || !moDuoc) && (
                            <span className="flex shrink-0 items-center gap-2 text-ct-xs tabular-nums text-ct-text-3">
                              {hocThu && <Badge tone="accent">{t.hocThu}</Badge>}
                              {thoiLuongBai && <span>{thoiLuongBai}</span>}
                              {!moDuoc && !sapRaMat && (
                                <Lock
                                  size={14}
                                  role="img"
                                  aria-hidden={false}
                                  aria-label={t.khoa}
                                  className="shrink-0"
                                />
                              )}
                            </span>
                          )}
                        </>
                      );

                      return (
                        <li key={lesson.id}>
                          {moDuoc ? (
                            <Link
                              href={duongBai(lesson.id)}
                              className="group ct-anim flex min-h-[44px] items-center gap-3 py-2.5 pl-14 pr-4 text-ct-sm transition-colors duration-[120ms] hover:bg-ct-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ct-focus"
                            >
                              {noiDung}
                            </Link>
                          ) : (
                            <div className="flex min-h-[44px] items-center gap-3 py-2.5 pl-14 pr-4 text-ct-sm">
                              {noiDung}
                            </div>
                          )}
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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-ct-sm">
        {!isAuthenticated && !sapRaMat ? (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-text-2">
            <span>{t.canDangNhap}</span>
            <Button
              variant="link"
              size="sm"
              href={`/login?callbackUrl=${encodeURIComponent(`/courses/${course.slug}`)}`}
              className="max-lg:min-h-10"
            >
              {t.dangNhap}
            </Button>
          </p>
        ) : (
          <span />
        )}

        <Link
          href={`/courses/${course.slug}/gop-y`}
          className="ct-anim ct-focus ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-ct-xs text-ct-text-2 transition-colors duration-[120ms] hover:text-ct-text lg:min-h-8"
        >
          <MessageSquarePlus size={16} aria-hidden="true" className="shrink-0 text-ct-text-3" />
          <span>{CHU_GOP_Y[nn].nut}</span>
          {soGopY != null && soGopY > 0 && (
            <span className="tabular-nums text-ct-text-3">· {soGopY}</span>
          )}
        </Link>
      </div>

      {moSoDo && !sapRaMat && sections.length > 0 && (
        <SoDoKhoa
          slug={course.slug}
          sections={boBaiCongCu(sections)}
          xong={laBaiXong}
          lang={nn}
          yeuCau={requirementsList}
          hocDuoc={whatYouLearnList}
          nhanVao={(id) => (coQuyenHoc || laHocThu(id) ? undefined : k.dangKyDeHoc)}
          onVaoHoc={(id) => {
            // Bài chưa mở được ⇒ đóng sơ đồ để thấy chỗ đăng ký; mở được thì trang chuyển luôn sang bài.
            if (!coQuyenHoc && !laHocThu(id)) setMoSoDo(false);
            onMoBaiSoDo(id);
          }}
          tenKhoa={giaiMa(pickLang(course.title, locale))}
          onDong={() => setMoSoDo(false)}
        />
      )}
    </section>
  );
}
