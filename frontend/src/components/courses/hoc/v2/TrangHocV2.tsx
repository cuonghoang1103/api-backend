'use client';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from 'react';
import { X } from 'lucide-react';
import type {
  Course,
  LessonDetail,
  LessonDto,
  LessonProgress,
  LessonVideoTrack,
  VideoTrackKey,
} from '@/types';
import { coursesApi } from '@/lib/api';
import { cn, pickLang } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import SoDoKhoa from '@/components/courses/so-do/SoDoKhoa';
import { ThuVienTaiLieu, type TepKhoa } from '@/components/courses/tai-lieu/TaiLieuKhoa';
import { useLopHtml } from '@/hooks/useLopHtml';
import { boBaiCongCu, laBaiCongCu } from '@/lib/boCongCu';
import { demBai } from '@/lib/danhSoChuong';
import { CHU_HOC_V2, giaiMa, type NgonNgu } from './chuHocV2';
import { ThanhTrenHocV2 } from './ThanhTrenHocV2';
import { MucLucHocV2 } from './MucLucHocV2';
import {
  NoiDungBaiV2,
  type BoDieuKhienVideoV2,
  type CourseVideoPlayerPropsV2,
  type FlatLessonV2,
  type LessonYouTubePlayerPropsV2,
} from './NoiDungBaiV2';
import { ThanhDuoiHocV2 } from './DieuHuongBaiV2';
import s from './hocV2.module.css';

const KHOA_AN_MUC_LUC = 'ct-hoc-an-muc-luc';

export interface TrangHocV2Props {
  slug: string;
  locale: 'vi' | 'en';
  setLocale: (locale: 'vi' | 'en') => void;
  course: Course;
  currentLesson: LessonDto | null;
  lessonDetail: LessonDetail | undefined;
  progress: LessonProgress[];
  isCompleted: (lessonId: number) => boolean;
  daXongBai: (lessonId: number) => boolean;
  overallProgress: number;
  flatLessons: FlatLessonV2[];
  currentIndex: number;
  prevLesson: LessonDto | null;
  nextLesson: LessonDto | null;
  chuongCuaBai: FlatLessonV2 | null;
  selectLesson: (lesson: LessonDto) => Promise<void>;
  markComplete: () => Promise<void>;
  savingProgress: boolean;
  expandedSections: Set<number>;
  setExpandedSections: Dispatch<SetStateAction<Set<number>>>;
  toggleSection: (id: number) => void;
  lessonDuration: (lesson: { id: number; videoDurationSeconds?: number }) => number;
  sectionDuration: (section: { totalDurationSeconds?: number }) => number;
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
  /** Khách / chưa ghi danh: chỉ mở bài học thử, giấu mọi thứ cần tài khoản. */
  xemThu: boolean;
  certificate: { id: number; certificateNumber: string } | null;
  thieuQuiz?: boolean;
  redeemCode: { code: string; expiresAt: string | null } | null;
  redeeming: boolean;
  handleRedeem: () => Promise<void>;
  courseDocs: TepKhoa[];
  thuVienMo: boolean;
  setThuVienMo: Dispatch<SetStateAction<boolean>>;
  dongThuVien: () => void;
  previewKind: (doc: {
    title: string;
    fileType?: string | null;
  }) => 'pdf' | 'image' | 'office' | null;
  previewDocument: (doc: {
    id: number;
    title: string;
    fileType?: string | null;
  }) => Promise<void>;
  previewingDocId: number | null;
  withLessonRef: (html: string, lessonId?: number | null) => string;
  toEmbedUrl: (raw?: string) => string;
  CourseVideoPlayer: ComponentType<CourseVideoPlayerPropsV2>;
  LessonYouTubePlayer: ComponentType<LessonYouTubePlayerPropsV2>;
}

export default function TrangHocV2({
  slug,
  locale,
  setLocale,
  course,
  currentLesson,
  lessonDetail,
  progress,
  isCompleted,
  daXongBai,
  overallProgress,
  flatLessons,
  currentIndex,
  prevLesson,
  nextLesson,
  chuongCuaBai,
  selectLesson,
  markComplete,
  savingProgress,
  expandedSections,
  toggleSection,
  lessonDuration,
  sectionDuration,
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
  courseDocs,
  thuVienMo,
  setThuVienMo,
  dongThuVien,
  previewKind,
  previewDocument,
  previewingDocId,
  withLessonRef,
  toEmbedUrl,
  CourseVideoPlayer,
  LessonYouTubePlayer,
}: TrangHocV2Props) {
  const nn: NgonNgu = locale === 'en' ? 'en' : 'vi';
  const h = CHU_HOC_V2[nn];

  const drawerId = useId();
  const drawerTitleId = useId();

  const [moMucLuc, setMoMucLuc] = useState(false);
  const [veDrawer, setVeDrawer] = useState(false);
  const [drawerHien, setDrawerHien] = useState(false);
  useLopHtml('co-ngan-mo', drawerHien);
  const [anMucLuc, setAnMucLuc] = useState(false);
  const [moSoDo, setMoSoDo] = useState(false);

  const nutMoMucLucRef = useRef<HTMLButtonElement>(null);
  const nutDongMucLucRef = useRef<HTMLButtonElement>(null);
  const khungDrawerRef = useRef<HTMLDivElement>(null);
  const asideCuonRef = useRef<HTMLElement>(null);
  const drawerCuonRef = useRef<HTMLDivElement>(null);
  const daMoDrawerRef = useRef(false);

  // Hydrate persisted desktop sidebar collapse preference.
  useEffect(() => {
    try {
      setAnMucLuc(window.localStorage.getItem(KHOA_AN_MUC_LUC) === '1');
    } catch {
      /* ignore storage errors */
    }
  }, []);

  const doiAnMucLuc = useCallback(() => {
    setAnMucLuc((cu) => {
      const moi = !cu;
      try {
        window.localStorage.setItem(KHOA_AN_MUC_LUC, moi ? '1' : '0');
      } catch {
        /* ignore storage errors */
      }
      return moi;
    });
  }, []);

  // Mount/animate mobile drawer (200ms slide + fade; instant under prefers-reduced-motion).
  useEffect(() => {
    if (moMucLuc) {
      setVeDrawer(true);
      const giam =
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.classList.contains('reduce-motion');
      if (giam) {
        setDrawerHien(true);
        return undefined;
      }
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setDrawerHien(true));
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    setDrawerHien(false);
    const giam =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('reduce-motion');
    if (giam) {
      setVeDrawer(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setVeDrawer(false), 200);
    return () => window.clearTimeout(timer);
  }, [moMucLuc]);

  // Body scroll lock, initial focus, focus return, Escape key, Tab focus trap, and ≥1024px auto-close.
  useEffect(() => {
    if (!moMucLuc) {
      if (daMoDrawerRef.current) {
        daMoDrawerRef.current = false;
        if (window.innerWidth < 1024) {
          nutMoMucLucRef.current?.focus();
        }
      }
      return undefined;
    }

    daMoDrawerRef.current = true;
    const cuOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rafFocus = window.requestAnimationFrame(() => {
      nutDongMucLucRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setMoMucLuc(false);
        return;
      }
      if (e.key === 'Tab') {
        const panel = khungDrawerRef.current;
        if (!panel) return;
        const focusables = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        const active = document.activeElement;

        if (e.shiftKey) {
          if (active === first || !panel.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !panel.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const mq = window.matchMedia('(min-width: 1024px)');
    const onMqChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) setMoMucLuc(false);
    };
    if (mq.matches) {
      setMoMucLuc(false);
    }

    window.addEventListener('keydown', onKeyDown);
    mq.addEventListener('change', onMqChange);

    return () => {
      window.cancelAnimationFrame(rafFocus);
      document.body.style.overflow = cuOverflow;
      window.removeEventListener('keydown', onKeyDown);
      mq.removeEventListener('change', onMqChange);
    };
  }, [moMucLuc]);

  // Phones/tablets: the floating assistant (`.ai-robot-fab`, fixed bottom-right just above the lesson bar) must never sit on
  // the video's control strip (fullscreen / volume). While the bottom 72px of the video frame overlap the robot, the html
  // class `hoc-v2-robot-nhuong` fades the robot out (hocV2.module.css); it comes back as soon as the video scrolls away.
  useEffect(() => {
    const goc = document.documentElement;
    let raf = 0;
    const kiem = () => {
      raf = 0;
      const fab = document.querySelector<HTMLElement>('.ai-robot-fab');
      const khung = khungVideoRef.current;
      let de = false;
      if (fab && khung && window.innerWidth < 1024) {
        const f = fab.getBoundingClientRect();
        const v = khung.getBoundingClientRect();
        de = f.width > 0 && v.width > 0 && f.left < v.right && f.right > v.left && f.top < v.bottom && f.bottom > v.bottom - 72;
      }
      goc.classList.toggle('hoc-v2-robot-nhuong', de);
    };
    const hen = () => {
      if (!raf) raf = window.requestAnimationFrame(kiem);
    };
    hen();
    const lap = window.setInterval(hen, 1000); // video frame can appear/resize after load without a scroll event
    window.addEventListener('scroll', hen, { passive: true });
    window.addEventListener('resize', hen);
    return () => {
      window.clearInterval(lap);
      window.removeEventListener('scroll', hen);
      window.removeEventListener('resize', hen);
      if (raf) window.cancelAnimationFrame(raf);
      goc.classList.remove('hoc-v2-robot-nhuong');
    };
  }, [khungVideoRef]);

  // Focus the close button once the drawer is actually in the DOM (the rAF above can run before it mounts).
  useEffect(() => {
    if (moMucLuc && veDrawer) nutDongMucLucRef.current?.focus();
  }, [moMucLuc, veDrawer]);

  // Wrap selectLesson for v2: update ?lessonId= in URL, close mobile drawer, and scroll window to top.
  const chonBaiV2 = useCallback(
    (lesson: LessonDto) => {
      setMoMucLuc(false);
      void selectLesson(lesson);
      if (typeof window !== 'undefined') {
        window.history.replaceState(window.history.state, '', `?lessonId=${lesson.id}`);
        const giamChuyenDong =
          window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
          document.documentElement.classList.contains('reduce-motion');
        window.scrollTo({ top: 0, behavior: giamChuyenDong ? 'auto' : 'smooth' });
      }
    },
    [selectLesson],
  );

  const sections = useMemo(() => course.sections ?? [], [course.sections]);
  const sectionsSoDo = useMemo(() => boBaiCongCu(sections), [sections]);
  // Chỗ đang dừng của từng bài cho thẻ "Bạn đang ở đây"; bài đang mở lấy giây thật của trình phát.
  const giayDangO = useCallback(
    (id: number) => {
      const luu = progress.find((p) => p.lessonId === id && !p.isCompleted)?.lastPositionSeconds ?? 0;
      return id === currentLesson?.id ? (layGiayVideo() || luu) : luu;
    },
    [progress, currentLesson?.id, layGiayVideo],
  );
  const tenKhoa = giaiMa(pickLang(course.title, locale));
  const soBaiXong = useMemo(
    () => flatLessons.filter((f) => !laBaiCongCu(f.lesson) && isCompleted(f.lesson.id)).length,
    [flatLessons, isCompleted],
  );
  const tongBai = demBai(flatLessons.map((f) => f.lesson)) || course.totalLessons || 0;

  const yeuCauSoDo = useMemo(
    () =>
      course.requirements
        ? giaiMa(pickLang(course.requirements, locale))
            .split(/\n+|•/)
            .map((x) => x.replace(/^[-*\s]+/, '').trim())
            .filter((x) => x.length > 3)
            .slice(0, 4)
        : undefined,
    [course.requirements, locale],
  );

  const hocDuocSoDo = useMemo(
    () =>
      course.whatYouLearn
        ? giaiMa(pickLang(course.whatYouLearn, locale))
            .split(/\n+|;\s+|•/)
            .map((x) => x.replace(/^[-*\s]+/, '').trim())
            .filter((x) => x.length > 3)
            .slice(0, 4)
        : undefined,
    [course.whatYouLearn, locale],
  );

  return (
    <div className={cn(s.goc, 'min-h-screen bg-ct-canvas pt-16 text-ct-text')}>
      <ThanhTrenHocV2
        slug={slug}
        tenKhoa={tenKhoa}
        locale={locale}
        setLocale={setLocale}
        h={h}
        overallProgress={overallProgress}
        xemThu={xemThu}
        prevLesson={prevLesson}
        nextLesson={nextLesson}
        onChonBai={chonBaiV2}
        moMucLuc={moMucLuc}
        drawerId={drawerId}
        nutMoMucLucRef={nutMoMucLucRef}
        onMoMucLuc={() => setMoMucLuc(true)}
        anMucLuc={anMucLuc}
        onDoiAnMucLuc={doiAnMucLuc}
        onMoSoDo={() => setMoSoDo(true)}
        coSoDo={sections.length > 0}
      />

      <div className="flex">
        {/* Desktop sticky sidebar */}
        {!anMucLuc && (
          <aside
            ref={asideCuonRef}
            className={cn(
              s.thanhBen,
              'thin-scroll sticky hidden w-[300px] shrink-0 overflow-y-auto overscroll-contain border-r border-ct-border bg-ct-surface lg:block',
            )}
          >
            <MucLucHocV2
              sections={sections}
              locale={locale}
              nn={nn}
              h={h}
              currentLessonId={currentLesson?.id ?? null}
              soBaiXong={soBaiXong}
              tongBai={tongBai}
              overallProgress={overallProgress}
              xemThu={xemThu}
              isCompleted={isCompleted}
              lessonDuration={lessonDuration}
              sectionDuration={sectionDuration}
              expandedSections={expandedSections}
              toggleSection={toggleSection}
              onChonBai={chonBaiV2}
              soTaiLieuKhoa={courseDocs.length}
              onMoThuVien={() => setThuVienMo(true)}
              khungCuonRef={asideCuonRef}
            />
          </aside>
        )}

        {/* Main reading region */}
        <main className="min-w-0 flex-1">
          <NoiDungBaiV2
            slug={slug}
            locale={locale}
            nn={nn}
            h={h}
            course={course}
            currentLesson={currentLesson}
            lessonDetail={lessonDetail}
            isCompleted={isCompleted}
            overallProgress={overallProgress}
            flatLessons={flatLessons}
            currentIndex={currentIndex}
            prevLesson={prevLesson}
            nextLesson={nextLesson}
            chuongCuaBai={chuongCuaBai}
            onChonBai={chonBaiV2}
            markComplete={markComplete}
            savingProgress={savingProgress}
            lessonDuration={lessonDuration}
            videoTracks={videoTracks}
            activeTrack={activeTrack}
            activeVideo={activeVideo}
            chooseTrack={chooseTrack}
            videoKey={videoKey}
            resumeAt={resumeAt}
            dangKyPlayer={dangKyPlayer}
            savePosition={savePosition}
            layGiayVideo={layGiayVideo}
            tuaToiMoc={tuaToiMoc}
            khungVideoRef={khungVideoRef}
            khungNoiDungRef={khungNoiDungRef}
            daDangNhap={daDangNhap}
            xemThu={xemThu}
            certificate={certificate}
            thieuQuiz={thieuQuiz}
            redeemCode={redeemCode}
            redeeming={redeeming}
            handleRedeem={handleRedeem}
            previewKind={previewKind}
            previewDocument={previewDocument}
            previewingDocId={previewingDocId}
            withLessonRef={withLessonRef}
            toEmbedUrl={toEmbedUrl}
            CourseVideoPlayer={CourseVideoPlayer}
            LessonYouTubePlayer={LessonYouTubePlayer}
          />
        </main>
      </div>

      {/* Mobile contents drawer (< lg) */}
      {veDrawer && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-label={h.dongMucLuc}
            onClick={() => setMoMucLuc(false)}
            className={cn(
              s.manCheDrawer,
              drawerHien && s.manCheDrawerMo,
              'absolute inset-0 bg-ct-overlay',
            )}
          />
          <div
            id={drawerId}
            ref={khungDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={drawerTitleId}
            className={cn(
              s.nganDrawer,
              drawerHien && s.nganDrawerMo,
              'absolute inset-y-0 left-0 flex w-[min(88vw,360px)] flex-col bg-ct-surface shadow-ct-3',
            )}
          >
            <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-ct-border px-4">
              <h2 id={drawerTitleId} className="truncate text-ct-sm font-semibold text-ct-text">
                {h.noiDungKhoaHoc}
              </h2>
              <Button
                ref={nutDongMucLucRef}
                variant="ghost"
                size="md"
                aria-label={h.dongMucLuc}
                onClick={() => setMoMucLuc(false)}
                className="w-10 shrink-0 px-0"
              >
                <X size={20} aria-hidden="true" />
              </Button>
            </div>

            <div
              ref={drawerCuonRef}
              className="thin-scroll relative flex-1 overflow-y-auto overscroll-contain"
            >
              <MucLucHocV2
                sections={sections}
                locale={locale}
                nn={nn}
                h={h}
                currentLessonId={currentLesson?.id ?? null}
                soBaiXong={soBaiXong}
                tongBai={tongBai}
                overallProgress={overallProgress}
                xemThu={xemThu}
                isCompleted={isCompleted}
                lessonDuration={lessonDuration}
                sectionDuration={sectionDuration}
                expandedSections={expandedSections}
                toggleSection={toggleSection}
                onChonBai={chonBaiV2}
                soTaiLieuKhoa={courseDocs.length}
                onMoThuVien={() => {
                  setMoMucLuc(false);
                  setThuVienMo(true);
                }}
                khungCuonRef={drawerCuonRef}
                trongDrawer
              />
            </div>
          </div>
        </div>
      )}

      {/* Course map (renders its own full-screen portal) */}
      {moSoDo && sections.length > 0 && (
        <SoDoKhoa
          slug={slug}
          sections={sectionsSoDo}
          xong={daXongBai}
          hienTai={currentLesson?.id ?? null}
          lang={nn}
          yeuCau={yeuCauSoDo}
          hocDuoc={hocDuocSoDo}
          tenKhoa={tenKhoa}
          giayDang={giayDangO}
          onDong={() => setMoSoDo(false)}
          onVaoHoc={(id) => {
            setMoSoDo(false);
            const f = flatLessons.find((x) => x.lesson.id === id);
            if (f && id !== currentLesson?.id) chonBaiV2(f.lesson);
          }}
        />
      )}

      {/* Course documents modal */}
      <ThuVienTaiLieu
        mo={thuVienMo}
        dong={dongThuVien}
        tenKhoa={tenKhoa}
        ghiChu={course.documentsNote}
        tep={courseDocs}
        coTheXem={(d) => previewKind(d) !== null}
        dangXemId={previewingDocId}
        onXem={(d) => {
          void previewDocument(d);
        }}
        linkTai={(d) => coursesApi.downloadDocumentUrl(d.id)}
        laAdmin={Boolean(course.isAdmin)}
        slugKhoa={slug}
        locale={nn}
      />

      {/* Mobile bottom navigation bar */}
      {currentLesson && (
        <ThanhDuoiHocV2
          slug={slug}
          h={h}
          daXong={isCompleted(currentLesson.id)}
          xemThu={xemThu || laBaiCongCu(currentLesson)}
          savingProgress={savingProgress}
          prevLesson={prevLesson}
          nextLesson={nextLesson}
          onChonBai={chonBaiV2}
          onDanhDauXong={() => void markComplete()}
          nutPhu={currentLesson.lessonType === 'QUIZ'}
        />
      )}
    </div>
  );
}
