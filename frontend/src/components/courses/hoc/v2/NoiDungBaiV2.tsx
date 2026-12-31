'use client';

import { Fragment, useId, type ComponentType, type RefObject, type ReactNode } from 'react';
import { baoHoc } from '@/components/cuongmini/gan/baoHoc';
import dynamic from 'next/dynamic';
import {
  Award,
  Copy,
  Download,
  ExternalLink,
  Eye,
  File,
  FileArchive,
  FileCheck2,
  FileImage,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  Github,
  ListChecks,
  Loader2,
  PenLine,
  PlayCircle,
  Presentation,
  Ticket,
} from 'lucide-react';
import { toast } from 'sonner';
import type {
  Course,
  CourseDocument,
  LessonDetail,
  LessonDto,
  LessonVideoTrack,
  VideoTrackKey,
} from '@/types';
import { coursesApi } from '@/lib/api';
import { altAnhSlide } from '@/lib/altAnhSlide';
import { cn, pickLang, sanitizeHtml, stripInlineColors } from '@/lib/utils';
import { isYouTubeUrl } from '@/lib/youtube-player';
import { moTaTheoNgonNgu } from '@/lib/moTaBai';
import { boBaiCongCu, laBaiCongCu } from '@/lib/boCongCu';
import { danhSoChuong, viTriBai } from '@/lib/danhSoChuong';
import BaiBoCongCu from '@/components/bo-cong-cu/BaiBoCongCu';
import { DaiCongCu } from '@/components/bo-cong-cu/DaiCongCu';
import ChoThanBai from '@/components/courses/hoc/ChoThanBai';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import KhoaBaiHoc, { NhacHocThu } from '@/components/courses/hoc/KhoaBaiHoc';
import { NhacVideoChung } from '@/components/courses/hoc/NhacVideoChung';
import GopYNhanhBai from '@/components/courses/gop-y/GopYNhanhBai';
import { CourseTutor } from '@/components/academy/CourseTutor';
import { CourseRoadmapPanel } from '@/components/academy/CourseRoadmap';
import { KhoiLuyenChuong } from '@/components/academy/ChapterQuiz';
import MoiVaoPhongVideo from '@/components/academy/MoiVaoPhongVideo';
import MucLucVideo from '@/components/academy/giaSu/MucLucVideo';
import LenhTrongVideo from '@/components/academy/giaSu/LenhTrongVideo';
import LuyenTapCodeLab from '@/components/courses/LuyenTapCodeLab';
import DuAnTrongBai from '@/components/courses/du-an/DuAnTrongBai';
import LessonQuizPlayer, { type QuizData } from '@/app/courses/[slug]/learn/LessonQuizPlayer';
import LessonPdfViewer from '@/app/courses/[slug]/learn/LessonPdfViewer';
import {
  dungLuong,
  giaiMa,
  loaiBai,
  phutDoc,
  thoiLuongVideo,
  TRACK_HINT_V2,
  TRACK_LABEL_V2,
  VIDEO_TRACK_ORDER_V2,
  type BoChuHocV2,
  type LoaiBaiHocV2,
  type NgonNgu,
} from './chuHocV2';
import { DieuHuongBaiV2 } from './DieuHuongBaiV2';
import NhayPhanBai from './NhayPhanBai';
import s from './hocV2.module.css';

const LuuVaoSoTay = dynamic(() => import('@/app/courses/[slug]/learn/LuuVaoSoTay'), { ssr: false });
const SoTayTuKiem = dynamic(() => import('@/app/courses/[slug]/learn/SoTayTuKiem'), { ssr: false });
const LenhTrongBai = dynamic(() => import('@/components/tu-dien-lenh/LenhTrongBai'), { ssr: false });

export type BoDieuKhienVideoV2 = {
  layGiay: () => number | null;
  tua: (giay: number) => void;
};

export interface FlatLessonV2 {
  sectionId: number;
  sectionTitle: string;
  sectionLocked: boolean;
  lesson: LessonDto;
}

export type CourseVideoPlayerPropsV2 = {
  src: string;
  onEnded?: () => void;
  startAt?: number;
  dangKy?: (h: BoDieuKhienVideoV2) => () => void;
  onProgressTick?: (seconds: number, force?: boolean) => void;
  onDuration?: (seconds: number) => void;
};

export type LessonYouTubePlayerPropsV2 = {
  videoId: string;
  title: string;
  dangKy?: (h: BoDieuKhienVideoV2) => () => void;
  onDuration?: (seconds: number) => void;
  onEnded?: () => void;
};

export interface NoiDungBaiV2Props {
  slug: string;
  locale: 'vi' | 'en';
  nn: NgonNgu;
  h: BoChuHocV2;
  course: Course;
  currentLesson: LessonDto | null;
  lessonDetail: LessonDetail | undefined;
  isCompleted: (lessonId: number) => boolean;
  overallProgress: number;
  flatLessons: FlatLessonV2[];
  currentIndex: number;
  prevLesson: LessonDto | null;
  nextLesson: LessonDto | null;
  chuongCuaBai: FlatLessonV2 | null;
  onChonBai: (lesson: LessonDto) => void;
  markComplete: () => Promise<void>;
  savingProgress: boolean;
  lessonDuration: (lesson: { id: number; videoDurationSeconds?: number }) => number;
  videoTracks: LessonVideoTrack[];
  activeTrack: VideoTrackKey | null;
  activeVideo: LessonVideoTrack | null;
  chooseTrack: (track: VideoTrackKey) => void;
  videoKey: number;
  resumeAt: number;
  dangKyPlayer: (h: BoDieuKhienVideoV2) => () => void;
  savePosition: (seconds: number, force?: boolean) => void;
  layGiayVideo: () => number | null;
  tuaToiMoc: (giay: number, track: VideoTrackKey | null) => void;
  khungVideoRef: RefObject<HTMLDivElement>;
  khungNoiDungRef: RefObject<HTMLDivElement>;
  daDangNhap: boolean;
  xemThu: boolean;
  certificate: { id: number; certificateNumber: string } | null;
  /** Học đủ bài nhưng chưa đủ quiz nên chưa có chứng nhận. */
  thieuQuiz?: boolean;
  redeemCode: { code: string; expiresAt: string | null } | null;
  redeeming: boolean;
  handleRedeem: () => Promise<void>;
  previewKind: (doc: { title: string; fileType?: string | null }) => 'pdf' | 'image' | 'office' | null;
  previewDocument: (doc: { id: number; title: string; fileType?: string | null }) => Promise<void>;
  previewingDocId: number | null;
  withLessonRef: (html: string, lessonId?: number | null) => string;
  toEmbedUrl: (raw?: string) => string;
  CourseVideoPlayer: ComponentType<CourseVideoPlayerPropsV2>;
  LessonYouTubePlayer: ComponentType<LessonYouTubePlayerPropsV2>;
}

function bieuTuongTepDinhKem(doc: CourseDocument) {
  const ext = (doc.title.split('.').pop() || '').toLowerCase();
  const ft = (doc.fileType || '').toLowerCase();

  if (
    ['zip', 'rar', '7z', 'tar', 'gz', 'tgz', 'bz2'].includes(ext) ||
    ft.includes('zip') ||
    ft.includes('compressed')
  ) {
    return <FileArchive size={20} aria-hidden="true" className="shrink-0 text-ct-text-3" />;
  }
  if (
    ['xls', 'xlsx', 'csv'].includes(ext) ||
    ft.includes('sheet') ||
    ft.includes('excel') ||
    ft.includes('csv')
  ) {
    return <FileSpreadsheet size={20} aria-hidden="true" className="shrink-0 text-ct-text-3" />;
  }
  if (
    ['ppt', 'pptx'].includes(ext) ||
    ft.includes('presentation') ||
    ft.includes('powerpoint')
  ) {
    return <Presentation size={20} aria-hidden="true" className="shrink-0 text-ct-text-3" />;
  }
  if (
    ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'avif', 'bmp'].includes(ext) ||
    ft.startsWith('image/')
  ) {
    return <FileImage size={20} aria-hidden="true" className="shrink-0 text-ct-text-3" />;
  }
  if (
    ['pdf', 'doc', 'docx', 'txt', 'md', 'rtf'].includes(ext) ||
    ft.includes('pdf') ||
    ft.includes('word') ||
    ft.includes('text')
  ) {
    return <FileText size={20} aria-hidden="true" className="shrink-0 text-ct-text-3" />;
  }
  return <File size={20} aria-hidden="true" className="shrink-0 text-ct-text-3" />;
}

export function NoiDungBaiV2({
  slug,
  locale,
  nn,
  h,
  course,
  currentLesson,
  lessonDetail,
  isCompleted,
  overallProgress,
  flatLessons,
  currentIndex,
  prevLesson,
  nextLesson,
  chuongCuaBai,
  onChonBai,
  markComplete,
  savingProgress,
  lessonDuration,
  videoTracks,
  activeTrack,
  activeVideo,
  chooseTrack,
  videoKey,
  resumeAt,
  dangKyPlayer,
  savePosition,
  layGiayVideo,
  tuaToiMoc,
  khungVideoRef,
  khungNoiDungRef,
  daDangNhap,
  xemThu,
  certificate,
  thieuQuiz,
  redeemCode,
  redeeming,
  handleRedeem,
  previewKind,
  previewDocument,
  previewingDocId,
  withLessonRef,
  toEmbedUrl,
  CourseVideoPlayer,
  LessonYouTubePlayer,
}: NoiDungBaiV2Props) {
  const ghiChuId = useId();
  const maNguonId = useId();
  const taiLieuId = useId();
  const noiDungId = useId();

  if (!currentLesson) {
    return (
      <div className="mx-auto w-full max-w-[784px] px-4 pb-28 pt-6 sm:px-8 lg:pb-16 lg:pt-10">
        <EmptyState
          icon={<PlayCircle />}
          title={h.chonBaiDeBatDau}
          className="rounded-ct-lg border border-ct-border bg-ct-surface"
        />
      </div>
    );
  }

  const daXong = isCompleted(currentLesson.id);
  const laCongCu = laBaiCongCu(currentLesson);
  const baiCongCu = currentIndex === 0 ? flatLessons.find((f) => laBaiCongCu(f.lesson))?.lesson ?? null : null;
  const tenBai = giaiMa(pickLang(currentLesson.title, locale));
  const moTaBai = giaiMa(moTaTheoNgonNgu(currentLesson.description, locale)).trim();

  // Cùng phép đánh số với mục lục; khoá không ghi số trong tên thì ở đây chỉ in tên chương.
  const viTriChuong = chuongCuaBai ? (course.sections ?? []).findIndex((s) => s.id === chuongCuaBai.sectionId) : -1;
  const chuong = viTriChuong >= 0 ? danhSoChuong((course.sections ?? []).map((s) => ({ ten: giaiMa(pickLang(s.title, locale)), bai: s.lessons })), nn)[viTriChuong] : null;
  const eyebrowChuong = chuong ? (chuong.so != null ? `${chuong.nhan} · ${chuong.ten}` : chuong.ten) : '';
  // Cùng phép đếm với mục lục: bài Bộ công cụ không có vị trí, không nằm trong tổng (WEB-66).
  const viTri = viTriBai(flatLessons.map((f) => f.lesson), currentLesson.id);

  const giayBai = lessonDuration(currentLesson);
  const kieu: LoaiBaiHocV2 = loaiBai(
    {
      ...currentLesson,
      videoTracks: videoTracks.length > 0 ? videoTracks : currentLesson.videoTracks,
      videoDurationSeconds: Math.max(currentLesson.videoDurationSeconds || 0, giayBai),
    },
    tenBai,
  );

  const iconKieu =
    kieu === 'quiz' ? (
      <ListChecks size={16} aria-hidden="true" className="shrink-0 text-ct-text-3" />
    ) : kieu === 'bai-tap' ? (
      <PenLine size={16} aria-hidden="true" className="shrink-0 text-ct-text-3" />
    ) : kieu === 'dap-an' ? (
      <FileCheck2 size={16} aria-hidden="true" className="shrink-0 text-ct-text-3" />
    ) : kieu === 'lab' ? (
      <FlaskConical size={16} aria-hidden="true" className="shrink-0 text-ct-text-3" />
    ) : kieu === 'video' ? (
      <PlayCircle size={16} aria-hidden="true" className="shrink-0 text-ct-text-3" />
    ) : (
      <FileText size={16} aria-hidden="true" className="shrink-0 text-ct-text-3" />
    );

  const chuKieu =
    kieu === 'quiz'
      ? h.loaiTracNghiem
      : kieu === 'bai-tap'
        ? h.loaiBaiTap
        : kieu === 'dap-an'
          ? h.loaiDapAn
          : kieu === 'lab'
            ? h.loaiThucHanh
            : kieu === 'video'
              ? currentLesson.chiThamKhao
                ? h.loaiVideoThamKhao
                : h.loaiVideo
              : h.loaiBaiDoc;

  const thoiLuongHoacDoc =
    videoTracks.length > 0 || kieu === 'video'
      ? giayBai > 0
        ? thoiLuongVideo(giayBai, nn)
        : ''
      : (kieu === 'doc' || kieu === 'lab') && currentLesson.content
        ? h.phutDocNhan(phutDoc(currentLesson.content))
        : '';

  const metaItems: Array<{ key: string; node: ReactNode }> = [
    {
      key: 'type',
      node: (
        <span className="inline-flex items-center gap-1.5">
          {iconKieu}
          <span>{chuKieu}</span>
        </span>
      ),
    },
    ...(thoiLuongHoacDoc
      ? [
          {
            key: 'dur',
            node: <span>{thoiLuongHoacDoc}</span>,
          },
        ]
      : []),
    ...(viTri
      ? [
          {
            key: 'pos',
            node: <span>{h.baiThu(viTri.thu, viTri.tong)}</span>,
          },
        ]
      : []),
  ];

  if (xemThu && !currentLesson.isFreePreview) {
    return (
      <article className="mx-auto w-full max-w-[784px] px-4 pb-28 pt-6 sm:px-8 lg:pb-16 lg:pt-10">
        {eyebrowChuong && (
          <p className="truncate text-ct-caption uppercase tracking-[0.04em] text-ct-text-3">{eyebrowChuong}</p>
        )}
        <h1 className={cn(eyebrowChuong && 'mt-2', 'break-words text-ct-h2 font-semibold text-ct-text [text-wrap:balance]')}>
          {tenBai}
        </h1>
        {moTaBai && <p className="mt-3 break-words text-ct-body-lg text-ct-text-2">{moTaBai}</p>}
        <KhoaBaiHoc slug={slug} lessonId={currentLesson.id} locale={nn} daDangNhap={daDangNhap} accessType={course.accessType} />
        <DieuHuongBaiV2
          slug={slug} locale={locale} h={h} daXong={false} savingProgress={false} xemThu
          prevLesson={prevLesson} nextLesson={nextLesson} onChonBai={onChonBai} onDanhDauXong={() => {}}
        />
      </article>
    );
  }

  const onKetThucVideo = () => {
    if (laCongCu) return; // video chung của bài Bộ công cụ: đọc tiếp bên dưới, không nhảy bài
    if (!isCompleted(currentLesson.id)) void markComplete(); else baoHoc('videoHet');
    if (nextLesson) {
      toast.info(h.chuyenBaiTiep);
      window.setTimeout(() => onChonBai(nextLesson), 1500);
    }
  };

  return (
    <article className="mx-auto w-full max-w-[784px] px-4 pb-28 pt-6 sm:px-8 lg:pb-16 lg:pt-10">
      {xemThu && <NhacHocThu slug={slug} lessonId={currentLesson.id} locale={nn} daDangNhap={daDangNhap} accessType={course.accessType} />}

      {/* 1. Certificate completion banner */}
      {certificate && (
        <section className="mb-8 rounded-ct-lg border border-ct-border bg-ct-success-bg p-5">
          <div className="flex items-start gap-3">
            <Award size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-ct-success" />
            <div className="min-w-0 flex-1">
              <h2 className="text-ct-h4 font-semibold text-ct-text">{h.chucMungHoanThanh}</h2>
              <p className="mt-1 text-ct-sm text-ct-text-2">{h.moTaChungChi}</p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  href={`/certificates/${certificate.certificateNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="max-lg:min-h-10"
                >
                  {h.xemChungChi}
                </Button>

                {redeemCode ? (
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(redeemCode.code);
                      toast.success(h.daSaoChepMa);
                    }}
                    aria-label={`${h.saoChepMa}: ${redeemCode.code}`}
                    title={h.saoChepMa}
                    className="ct-anim ct-focus inline-flex h-8 items-center gap-1.5 rounded-ct-md border border-ct-border-strong bg-ct-surface px-3 font-mono text-ct-sm font-semibold text-ct-text transition-colors duration-[120ms] hover:bg-ct-surface-2 max-lg:min-h-10"
                  >
                    <Ticket size={14} aria-hidden="true" className="shrink-0 text-ct-success" />
                    <span>{redeemCode.code}</span>
                    <Copy size={14} aria-hidden="true" className="shrink-0 text-ct-text-3" />
                  </button>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={redeeming}
                    leftIcon={<Ticket size={14} />}
                    onClick={() => void handleRedeem()}
                    className="max-lg:min-h-10"
                  >
                    {h.doiMaGiam}
                  </Button>
                )}
              </div>

              {redeemCode?.expiresAt && (
                <p className="mt-2 text-ct-xs tabular-nums text-ct-text-3">
                  {h.hanDungMa(
                    new Date(redeemCode.expiresAt).toLocaleDateString(
                      nn === 'en' ? 'en-US' : 'vi-VN',
                    ),
                  )}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {thieuQuiz && (
        <section className="mb-8 rounded-ct-lg border border-ct-border bg-ct-surface p-5">
          <div className="flex items-start gap-3">
            <Award size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-ct-text-3" />
            <div className="min-w-0 flex-1">
              <h2 className="text-ct-h4 font-semibold text-ct-text">{h.thieuQuizTieuDe}</h2>
              <p className="mt-1 text-ct-sm text-ct-text-2">{h.thieuQuizMoTa}</p>
              <Button variant="secondary" size="sm" href="/certificates/my" className="mt-3 max-lg:min-h-11">
                {h.xemConThieu}
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* 2. Lesson header */}
      <header>
        {eyebrowChuong && (
          <p className="truncate text-ct-caption uppercase tracking-[0.04em] text-ct-text-3">
            {eyebrowChuong}
          </p>
        )}

        <h1
          className={cn(
            eyebrowChuong && 'mt-2',
            'break-words text-ct-h2 font-semibold text-ct-text [text-wrap:balance]',
          )}
        >
          {tenBai}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-sm tabular-nums text-ct-text-2">
          {metaItems.map((m, i) => (
            <Fragment key={m.key}>
              {i > 0 && (
                <span aria-hidden="true" className="text-ct-text-3">
                  ·
                </span>
              )}
              {m.node}
            </Fragment>
          ))}
          {daXong && (
            <>
              <span aria-hidden="true" className="text-ct-text-3">
                ·
              </span>
              <Badge tone="success">{h.daXong}</Badge>
            </>
          )}
        </div>

        {moTaBai && <p className="mt-3 break-words text-ct-body-lg text-ct-text-2">{moTaBai}</p>}
      </header>

      {baiCongCu && <DaiCongCu slug={slug} locale={nn} onMo={() => onChonBai(baiCongCu)} />}

      <ChoThanBai bai={currentLesson} locale={nn} onThuLai={() => onChonBai(currentLesson)} />

      {/* 3. QUIZ */}
      {currentLesson.lessonType === 'QUIZ' && chuongCuaBai && !xemThu && (
        <div className="mt-6 empty:hidden">
          <KhoiLuyenChuong
            key={chuongCuaBai.sectionId}
            courseId={course.id}
            courseCode={course.courseCode ?? undefined}
            sectionId={chuongCuaBai.sectionId}
            sectionTitle={chuongCuaBai.sectionTitle}
          />
        </div>
      )}

      {currentLesson.lessonType === 'QUIZ' &&
        (currentLesson as { quizData?: QuizData }).quizData && (
          <div className="mt-6">
            <LessonQuizPlayer
              key={currentLesson.id}
              quiz={(currentLesson as { quizData?: QuizData }).quizData as QuizData}
              locale={locale}
              luuLuotCho={daDangNhap ? currentLesson.id : undefined}
              onSubmitted={() => {
                if (!isCompleted(currentLesson.id)) void markComplete();
              }}
            />
          </div>
        )}

      {/* 4. EXERCISE / SOLUTION */}
      {/* PDF đi qua đường tải tài liệu (cần ghi danh) ⇒ khách chỉ thấy tên tệp ở mục Tài liệu bên dưới. */}
      {!xemThu && (currentLesson.lessonType === 'EXERCISE' || currentLesson.lessonType === 'SOLUTION') &&
        (() => {
          const pdf = (currentLesson.documents || []).find(
            (d) =>
              (d.fileType || '').toLowerCase().includes('pdf') ||
              /\.pdf(\?|$)/i.test(d.fileUrl || '') ||
              /\.pdf(\?|$)/i.test(d.title || ''),
          );
          if (!pdf) {
            // Lab của khoá Courses là bài viết + video, không có PDF ⇒ chỉ báo thiếu khi bài thật sự trống.
            if (videoTracks.length > 0 || currentLesson.content || currentLesson.content === undefined) return null;
            return (
              <div className="mt-6 rounded-ct-lg border border-ct-border bg-ct-surface p-6 text-ct-sm text-ct-text-3">
                {h.chuaCoPdf}
              </div>
            );
          }
          return (
            <div className="mt-6">
              <LessonPdfViewer
                key={pdf.id}
                url={coursesApi.downloadDocumentUrl(pdf.id)}
                title={pdf.title}
              />
            </div>
          );
        })()}

      {/* 5. Video & video companion tools */}
      {videoTracks.length > 0 && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* KH-20: chỉ hiện bản video đang có; một bản thì không cần thẻ chọn. */}
            {videoTracks.length > 1 ? (<div
              role="tablist"
              aria-label={h.ngonNguVideo}
              className="inline-flex rounded-ct-md bg-ct-surface-2 p-1"
            >
              {VIDEO_TRACK_ORDER_V2.filter((key) => videoTracks.some((t) => t.track === key)).map((key) => {
                const on = activeTrack === key;
                const hint = TRACK_HINT_V2[key][nn];
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    title={hint}
                    onClick={() => chooseTrack(key)}
                    className={cn(
                      'ct-anim ct-focus h-8 rounded-ct-sm px-3 text-ct-sm font-medium transition-colors duration-[120ms]',
                      on
                        ? 'bg-ct-surface text-ct-text shadow-ct-1'
                        : 'text-ct-text-2 hover:text-ct-text',
                    )}
                  >
                    {TRACK_LABEL_V2[key]}
                  </button>
                );
              })}
            </div>) : <span />}

            {activeVideo?.credit && (
              <p className="text-ct-xs text-ct-text-3">{h.nguonVideo(activeVideo.credit)}</p>
            )}
          </div>

          <div
            ref={khungVideoRef}
            className="mt-3 aspect-video scroll-mt-32 overflow-hidden rounded-ct-lg bg-black"
          >
            {(() => {
              const platform = activeVideo?.platform || 'EMBED';
              const url = activeVideo?.url || '';
              const frameKey = `${videoKey}-${activeTrack}`;

              if (!url) {
                return (
                  <div className="flex h-full w-full items-center justify-center gap-2 text-ct-sm text-ct-code-text">
                    <Loader2 size={18} aria-hidden="true" className="animate-spin" />
                    <span>{h.dangTaiVideo}</span>
                  </div>
                );
              }

              if (
                platform === 'DIRECT' ||
                /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url) ||
                url.startsWith('blob:')
              ) {
                return (
                  <CourseVideoPlayer
                    key={frameKey}
                    src={url}
                    startAt={resumeAt}
                    dangKy={dangKyPlayer}
                    onProgressTick={savePosition}
                    onEnded={onKetThucVideo}
                  />
                );
              }

              const { isYT, videoId } = isYouTubeUrl(url);
              if (isYT && videoId) {
                return (
                  <LessonYouTubePlayer
                    key={frameKey}
                    videoId={videoId}
                    title={tenBai}
                    dangKy={dangKyPlayer}
                    onEnded={onKetThucVideo}
                  />
                );
              }

              return (
                <iframe
                  key={frameKey}
                  src={toEmbedUrl(url)}
                  title={tenBai}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full"
                />
              );
            })()}
          </div>

          <div className="mt-4 space-y-4 [&>*]:mt-0">
            <NhacVideoChung v2 course={course} bai={currentLesson} track={activeTrack} locale={locale} onChonBai={onChonBai} />
            {/* Mục lục + lệnh trong video đọc /api/v1/video/* — cần đăng nhập. */}
            {!xemThu && (
              <MucLucVideo
                lessonId={currentLesson.id}
                track={activeVideo?.url ? activeTrack : null}
                layGiay={layGiayVideo}
                tua={(g) => tuaToiMoc(g, null)}
              />
            )}

            {!xemThu && (
              <LenhTrongVideo
                lessonId={currentLesson.id}
                track={activeVideo?.url ? activeTrack : null}
                layGiay={layGiayVideo}
                tua={(g) => tuaToiMoc(g, null)}
              />
            )}

            {!laCongCu && <LuyenTapCodeLab
              courseSlug={slug}
              lessonSlug={currentLesson.slug}
              lessonId={currentLesson.id}
              lessonTitle={tenBai}
              locale={locale}
            />}

            {activeTrack === 'YT' && activeVideo?.url && (
              <div>
                <a
                  href={activeVideo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ct-anim ct-focus inline-flex items-center gap-1.5 rounded-ct-xs text-ct-xs text-ct-text-3 transition-colors duration-[120ms] hover:text-ct-accent-text"
                >
                  <ExternalLink size={14} aria-hidden="true" />
                  <span>{h.xemTrenYoutube}</span>
                </a>
              </div>
            )}

            {!xemThu && (
              <MoiVaoPhongVideo
                lessonId={currentLesson.id}
                duongDanVe={`/courses/${slug}/learn?lessonId=${currentLesson.id}`}
                track={activeTrack}
              />
            )}

            <GopYNhanhBai
              courseSlug={slug}
              lessonId={currentLesson.id}
              locale={locale}
              daDangNhap={daDangNhap}
              coVideo={Boolean(activeVideo?.url)}
              track={activeTrack}
              layGiay={layGiayVideo}
              tuaToi={tuaToiMoc}
            />
          </div>
        </div>
      )}

      {/* 6. Lesson text (no card, no heading). Bài dài có slide ⇒ thanh "Đi tới: Video · Slide · Bài đọc · Thực hành"
          + nút thu gọn slide (NhayPhanBai, 21/12/2026). */}
      {currentLesson.content && !laCongCu && (
        <NhayPhanBai
          noiDungRef={khungNoiDungRef}
          videoRef={khungVideoRef}
          idNoiDung={noiDungId}
          noiDung={currentLesson.content}
          locale={locale}
          coVideo={videoTracks.length > 0}
        />
      )}
      {currentLesson.content && (() => {
        const thanBai = (
        <div
          id={noiDungId}
          ref={khungNoiDungRef}
          data-ml={locale}
          className={cn('rich-content', s.baiDoc, 'mt-8')}
          dangerouslySetInnerHTML={{
            __html: withLessonRef(
              altAnhSlide(sanitizeHtml(stripInlineColors(currentLesson.content || '')), locale),
              currentLesson.id,
            ),
          }}
        />
        );
        return laCongCu ? <BaiBoCongCu slug={slug} locale={nn} tenKhoa={pickLang(course.title, locale)} duPhong={thanBai} /> : thanBai;
      })()}

      {/* 7. Course project milestone + teaching notes */}
      {!xemThu && <div className="mt-8 empty:hidden">
        <DuAnTrongBai
          courseSlug={slug}
          lessonSlug={currentLesson.slug}
          locale={locale}
          daDangNhap={daDangNhap}
          onXongMoc={() => {
            if (!isCompleted(currentLesson.id)) void markComplete();
          }}
          denBai={(lessonSlug) => {
            const f = flatLessons.find((x) => x.lesson.slug === lessonSlug);
            if (f) onChonBai(f.lesson);
          }}
        />
      </div>}

      {lessonDetail?.teachingNotes && (
        <section aria-labelledby={ghiChuId} className="mt-12 border-t border-ct-border pt-8">
          <h2 id={ghiChuId} className="text-ct-h4 font-semibold text-ct-text">
            {h.ghiChuGiangDay}
          </h2>
          <div
            data-ml={locale}
            className={cn('rich-content', s.baiDoc, 'mt-4')}
            dangerouslySetInnerHTML={{
              __html: withLessonRef(
                sanitizeHtml(stripInlineColors(lessonDetail.teachingNotes || '')),
                currentLesson.id,
              ),
            }}
          />
        </section>
      )}

      {/* Ô tra lệnh: chỉ có lề khi thật sự có ô (khoá không dạy lệnh ⇒ chỉ còn một div rỗng). */}
      {currentLesson.slug && (
        <div className="[&>section]:mb-0 [&>section]:mt-12">
          <LenhTrongBai key={currentLesson.slug} khoa={slug} bai={currentLesson.slug} />
        </div>
      )}

      {/* 8. Notebook, self-check & AI tutor */}
      {!xemThu && <div className="mt-12 space-y-6 empty:hidden [&>*]:mb-0 [&>*]:mt-0">
        <LuuVaoSoTay courseSlug={slug} lessonId={currentLesson.id} />
        <SoTayTuKiem lessonId={currentLesson.id} />
        <CourseTutor
          lessonId={currentLesson.id}
          courseSlug={slug}
          courseCode={course.courseCode ?? undefined}
          courseTitle={giaiMa(pickLang(course.title, locale))}
          lessonTitle={tenBai}
          noiDungHtml={altAnhSlide(currentLesson.content ?? '', locale)}
          locale={locale}
        />
      </div>}

      {/* 9. Source code */}
      {lessonDetail?.sourceCodeUrl && (
        <section aria-labelledby={maNguonId} className="mt-12 border-t border-ct-border pt-8">
          <h2 id={maNguonId} className="text-ct-h4 font-semibold text-ct-text">
            {h.maNguon}
          </h2>
          <div className="mt-4 flex items-center gap-3 rounded-ct-lg border border-ct-border bg-ct-surface p-4">
            <Github size={20} aria-hidden="true" className="shrink-0 text-ct-text-3" />
            <span className="min-w-0 flex-1 truncate font-mono text-ct-sm text-ct-text-2">
              {lessonDetail.sourceCodeUrl}
            </span>
            <Button
              variant="secondary"
              size="sm"
              href={lessonDetail.sourceCodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              rightIcon={<ExternalLink size={14} />}
              className="shrink-0 max-lg:min-h-10"
            >
              {h.moTrenGithub}
            </Button>
          </div>
        </section>
      )}

      {/* 10. Attachments */}
      {xemThu && currentLesson.documents && currentLesson.documents.length > 0 && (
        <p className="mt-12 border-t border-ct-border pt-8 text-ct-sm text-ct-text-2">
          {h.taiLieuCanTaiKhoan} {currentLesson.documents.map((d) => d.title).join(', ')}
        </p>
      )}
      {!xemThu && currentLesson.documents && currentLesson.documents.length > 0 && (
        <section aria-labelledby={taiLieuId} className="mt-12 border-t border-ct-border pt-8">
          <h2 id={taiLieuId} className="text-ct-h4 font-semibold text-ct-text">
            {h.taiLieuDinhKem}
          </h2>
          <ul className="mt-4 divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface">
            {currentLesson.documents.map((doc) => {
              const downloadHref = coursesApi.downloadDocumentUrl(doc.id);
              const coXemTruoc = previewKind(doc) !== null;
              const dangXem = previewingDocId === doc.id;
              const dungLuongChu = doc.fileSizeBytes > 0 ? dungLuong(doc.fileSizeBytes, nn) : '';
              const luotTaiChu = doc.downloadCount > 0 ? h.luotTai(doc.downloadCount) : '';
              const metaTep = [dungLuongChu, luotTaiChu].filter(Boolean).join(' · ');

              return (
                <li key={doc.id} className="flex items-center gap-3 px-4 py-3">
                  {bieuTuongTepDinhKem(doc)}

                  <a
                    href={downloadHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ct-focus group min-w-0 flex-1 rounded-ct-xs"
                  >
                    <p className="ct-anim truncate text-ct-sm font-medium text-ct-text transition-colors duration-[120ms] group-hover:text-ct-accent-text">
                      {doc.title}
                    </p>
                    {metaTep && (
                      <p className="mt-0.5 text-ct-xs tabular-nums text-ct-text-3">{metaTep}</p>
                    )}
                  </a>

                  {coXemTruoc && (
                    <Button
                      variant="ghost"
                      size="md"
                      loading={dangXem}
                      aria-label={h.xemTruoc}
                      title={h.xemTruoc}
                      onClick={() => void previewDocument(doc)}
                      className="w-10 shrink-0 px-0"
                    >
                      {dangXem ? null : <Eye size={18} aria-hidden="true" />}
                    </Button>
                  )}

                  <Button
                    variant="ghost"
                    size="md"
                    href={downloadHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={h.taiVe}
                    title={h.taiVe}
                    className="w-10 shrink-0 px-0"
                  >
                    <Download size={18} aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 11. Quick feedback when lesson has no video */}
      {videoTracks.length === 0 && (
        <div className="mt-12">
          <GopYNhanhBai
            courseSlug={slug}
            lessonId={currentLesson.id}
            locale={locale}
            daDangNhap={daDangNhap}
            coVideo={false}
            track={null}
            layGiay={layGiayVideo}
            tuaToi={tuaToiMoc}
          />
        </div>
      )}

      {/* 12. Course roadmap panel (collapsed by default) */}
      {course.sections && course.sections.length > 0 && (
        <div className="mt-12 [&>*]:mb-0">
          <CourseRoadmapPanel
            sections={boBaiCongCu(course.sections)}
            isCompleted={isCompleted}
            currentLessonId={currentLesson.id}
            overallProgress={overallProgress}
            courseId={course.id}
            courseCode={course.courseCode ?? undefined}
            onJump={onChonBai}
          />
        </div>
      )}

      {/* 13. End-of-lesson navigation (desktop) */}
      <DieuHuongBaiV2
        slug={slug}
        locale={locale}
        h={h}
        daXong={daXong}
        savingProgress={savingProgress}
        prevLesson={prevLesson}
        nextLesson={nextLesson}
        onChonBai={onChonBai}
        onDanhDauXong={() => void markComplete()}
        nutPhu={currentLesson.lessonType === 'QUIZ'}
        xemThu={xemThu || laCongCu}
      />
    </article>
  );
}
