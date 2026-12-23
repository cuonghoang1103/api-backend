'use client';

import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAcademyProfile } from '@/hooks/useAcademyProfile';
import { kyTheoKhung } from '@/components/academy/locTheoNganh';
import { baiHocDau } from '@/lib/hocNhanh';
import {
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  Clock,
  GraduationCap,
  Hourglass,
  Layers,
  Star,
} from 'lucide-react';
import { toast } from 'sonner';
import type {
  BaoGomKhoa,
  Course,
  CourseReview,
  CourseSection,
  KyChuongTrinh,
  LessonDto,
} from '@/types';
import { coursesApi } from '@/lib/api';
import { COURSE_PAYMENT_ENABLED } from '@/lib/featureFlags';
import {
  acknowledgePrereq,
  getPrerequisites,
  hasAcknowledgedPrereq,
  type PrereqCourse,
} from '@/lib/coursePrerequisites';
import { nenMotCot, tachGachDauDong } from '@/lib/courseBlurb';
import { tachCauDai } from '@/lib/courseDescription';
import { phimKhoa } from '@/lib/videoMoDau';
import { CourseDescription } from '@/components/courses/CourseDescription';
import { HangKhoaV2 } from '@/components/courses/chuong-trinh/v2/TheKhoaV2';
import {
  chonNgonNgu,
  tenNganh,
  type BoChu,
  type NgonNgu,
} from '@/components/courses/chuong-trinh/chu';
import type { CHU_KHOA } from '@/components/courses/chuong-trinh/chuKhoa';
import { AnhDaiDien } from '@/components/ui/AnhDaiDien';
import { AnhNguoiDung, TenNguoiDung, docMuc } from '@/components/nguoi-dung';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn, pickLang } from '@/lib/utils';
import {
  CHU_KHOA_V2,
  dinhGiaVnd,
  giaiMa,
  goMaHoaKep,
  soKyAcademy,
  thangCapNhat,
  type BoChuKhoaV2,
} from './chuKhoaV2';
import { DuAnKhoaV2 } from './DuAnKhoaV2';
import { MucLucV2 } from './MucLucV2';
import { PhongLabV2 } from './PhongLabV2';
import { LuyenPhongVanV2 } from './LuyenPhongVanV2';
import { ThanhCtaMobileV2 } from './ThanhCtaMobileV2';
import { TheDangKyV2 } from './TheDangKyV2';
import v2s from './v2.module.css';
import { chuTachVideo, chuThieuDo, chuTongVideo } from '@/lib/thoiLuongKhoa';

export interface TrangKhoaV2Props {
  course: Course;
  locale: 'vi' | 'en';
  en: boolean;
  t: (typeof CHU_KHOA)[NgonNgu];
  c: BoChu;
  reviews: CourseReview[];
  sections: CourseSection[];
  allLessons: LessonDto[];
  soChuong: number;
  soBai: number;
  giayVideo: number;
  soQuiz: number;
  bg: BaoGomKhoa | null;
  dangSoan: boolean;
  sapRaMat: boolean;
  khungSRM: { soChuongDuKien?: number; soBaiDuKien?: number };
  accessType: string;
  isPaidCourse: boolean;
  isCodeCourse: boolean;
  vaoDuoc: boolean;
  tienDo: number;
  isAuthenticated: boolean;
  isAdminViewer: boolean;
  isAcademy: boolean;
  whatYouLearnList: string[];
  requirementsList: string[];
  baiXong: Set<number>;
  laBaiXong: (id: number) => boolean;
  expandedSections: Set<number>;
  setExpandedSections: Dispatch<SetStateAction<Set<number>>>;
  toggleSection: (id: number) => void;
  batDauHoc: () => Promise<void>;
  nhanNut: string;
  duongBai: (lessonId?: number) => string;
  enrolling: boolean;
  buying: boolean;
  activatingCode: boolean;
  accessCode: string;
  setAccessCode: (v: string) => void;
  codeError: string;
  setCodeError: (v: string) => void;
  handleEnroll: () => Promise<void>;
  handleBuyCourse: () => Promise<void>;
  handleActivateCode: () => Promise<void>;
  soGopY: number | null;
  canReview: boolean;
  displayReviewCount: number;
  displayAvgRating: number;
  reviewRating: number;
  setReviewRating: (v: number) => void;
  reviewHover: number;
  setReviewHover: (v: number) => void;
  reviewContent: string;
  setReviewContent: (v: string) => void;
  submittingReview: boolean;
  submitReview: () => Promise<void>;
  /** Đặt dưới cùng, trong khung nội dung (mục "Đọc từng bài" do page.tsx đưa vào). */
  cuoiTrang?: ReactNode;
}

const PHAN_CACH_MUC = 'mt-12 border-t border-ct-border pt-10';

export default function TrangKhoaV2({
  cuoiTrang,
  course,
  locale,
  en,
  t,
  c,
  reviews,
  sections,
  allLessons,
  soChuong,
  soBai,
  giayVideo,
  soQuiz,
  bg,
  dangSoan,
  sapRaMat,
  khungSRM,
  accessType,
  isPaidCourse,
  isCodeCourse,
  vaoDuoc,
  tienDo,
  isAuthenticated,
  isAdminViewer,
  isAcademy,
  whatYouLearnList,
  requirementsList,
  baiXong,
  laBaiXong,
  expandedSections,
  setExpandedSections,
  toggleSection,
  batDauHoc,
  duongBai,
  enrolling,
  buying,
  activatingCode,
  accessCode,
  setAccessCode,
  codeError,
  setCodeError,
  handleBuyCourse,
  handleActivateCode,
  soGopY,
  canReview,
  displayReviewCount,
  displayAvgRating,
  reviewRating,
  setReviewRating,
  reviewHover,
  setReviewHover,
  reviewContent,
  setReviewContent,
  submittingReview,
  submitReview,
}: TrangKhoaV2Props) {
  const router = useRouter();
  const nn: NgonNgu = en ? 'en' : 'vi';
  const k: BoChuKhoaV2 = CHU_KHOA_V2[nn];
  const nutChinhRef = useRef<HTMLButtonElement | null>(null);
  const reviewTextareaId = useId();

  const [daGan, setDaGan] = useState(false);
  const [hienNenTang, setHienNenTang] = useState(false);
  const [moFormDanhGia, setMoFormDanhGia] = useState(false);

  const prereqs = useMemo(() => getPrerequisites(course.slug), [course.slug]);

  useEffect(() => {
    setDaGan(true);
  }, []);

  useEffect(() => {
    // Đã ghi danh / đã vào học được thì không nhắc "nên học trước" nữa.
    setHienNenTang(prereqs.length > 0 && !course.isEnrolled && !vaoDuoc && !hasAcknowledgedPrereq(course.slug));
  }, [course.slug, course.isEnrolled, vaoDuoc, prereqs.length]);

  const coPhienCode =
    daGan &&
    course.enrollmentSource === 'CODE' &&
    Boolean(course.hasPaidAccess) &&
    typeof sessionStorage !== 'undefined' &&
    Boolean(sessionStorage.getItem(`code_session_${course.id}`));

  const coQuyenHoc = vaoDuoc || coPhienCode;
  const canNhapLaiMa =
    !vaoDuoc && Boolean(course.hasPaidAccess) && course.enrollmentSource === 'CODE' && !coPhienCode;

  const phanTramTienDo = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        baiXong.size > 0 && allLessons.length > 0
          ? (baiXong.size / allLessons.length) * 100
          : tienDo,
      ),
    ),
  );

  const baiTiepTheo = useMemo(
    () => baiHocDau(allLessons.filter((l) => !baiXong.has(l.id))) ?? null,
    [allLessons, baiXong],
  );
  const baiTiepTheoTen = baiTiepTheo ? giaiMa(pickLang(baiTiepTheo.title, locale)) : null;

  const coNutChinh =
    !sapRaMat &&
    (coQuyenHoc ||
      accessType === 'FREE' ||
      accessType === 'PRO' ||
      (isPaidCourse && COURSE_PAYMENT_ENABLED && !canNhapLaiMa));

  const nhanNutChinh = coQuyenHoc
    ? phanTramTienDo > 0
      ? t.tiepTuc
      : t.batDau
    : accessType === 'FREE'
      ? t.batDau
      : accessType === 'PRO'
        ? k.nangCapPro
        : k.muaKhoaHoc;

  const dangXuLyChinh = coQuyenHoc || accessType === 'FREE' ? enrolling : buying;

  const onBamChinh = useCallback(() => {
    if (coQuyenHoc) {
      if (!vaoDuoc && coPhienCode) {
        router.push(tienDo > 0 ? duongBai() : duongBai(baiHocDau(allLessons)?.id));
        return;
      }
      void batDauHoc();
      return;
    }
    if (accessType === 'FREE') {
      void batDauHoc();
      return;
    }
    if (accessType === 'PRO') {
      router.push('/pro');
      return;
    }
    if (isPaidCourse && COURSE_PAYMENT_ENABLED) {
      void handleBuyCourse();
    }
  }, [
    coQuyenHoc,
    vaoDuoc,
    coPhienCode,
    router,
    tienDo,
    duongBai,
    allLessons,
    batDauHoc,
    accessType,
    isPaidCourse,
    handleBuyCourse,
  ]);

  const onMoBaiSoDo = useCallback(
    (lessonId: number) => {
      const hocThu = !course.isEnrolled && course.sections?.some((sec) => sec.lessons?.some((l) => l.id === lessonId && l.isFreePreview));
      if (coQuyenHoc || hocThu) {
        router.push(duongBai(lessonId));
        return;
      }
      toast.info(k.dangKyDeMoBai);
      if (accessType === 'FREE') {
        void batDauHoc();
        return;
      }
      const giamChuyenDong =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('dang-ky')?.scrollIntoView({
        behavior: giamChuyenDong ? 'auto' : 'smooth',
        block: 'center',
      });
    },
    [coQuyenHoc, course, router, duongBai, k.dangKyDeMoBai, accessType, batDauHoc],
  );

  const tenKhoa = giaiMa(pickLang(course.title, locale));
  const moTaNgan = course.shortDescription
    ? giaiMa(pickLang(course.shortDescription, locale)).trim()
    : '';

  const danhSachHocDuoc = useMemo(
    () =>
      course.whatYouLearn?.includes('|||')
        ? tachGachDauDong(pickLang(course.whatYouLearn, locale))
        : whatYouLearnList,
    [course.whatYouLearn, locale, whatYouLearnList],
  );

  const danhSachYeuCau = useMemo(
    () =>
      course.requirements?.includes('|||')
        ? tachCauDai(tachGachDauDong(pickLang(course.requirements, locale)))
        : requirementsList,
    [course.requirements, locale, requirementsList],
  );

  const baiTheoSlug = useMemo(
    () =>
      Object.fromEntries(
        sections.flatMap((sec) =>
          (sec.lessons ?? [])
            .filter((l) => l.slug)
            .map((l) => [l.slug as string, l.id]),
        ),
      ),
    [sections],
  );

  // KH-12: đã chọn ngành thì ghi kỳ theo khung ngành đó — cùng con số với /academy (ô kỳ trong CSDL chỉ giữ được một ngành).
  const { profile: hoSoNganh } = useAcademyProfile();
  const kyKhung = isAcademy ? kyTheoKhung(hoSoNganh, course.courseCode) : null;
  const tenKyHoc = kyKhung ? `Kỳ ${kyKhung}` : course.semesterName;

  const eyebrowMuc: string[] = isAcademy
    ? [
        course.courseCode ? giaiMa(course.courseCode) : '',
        k.fptuAcademy,
        tenKyAcademy(tenKyHoc, c, locale),
      ].filter(Boolean)
    : [
        course.loTrinhKy != null ? c.hocKy(course.loTrinhKy) : '',
        course.categorySlug || course.categoryName
          ? tenNganh(course.categorySlug, course.categoryName, nn)
          : '',
      ].filter(Boolean);

  const thoiLuong = course.thoiLuong ?? { giay: giayVideo, giayVi: giayVideo, giayEn: 0, soVideo: 0, soDaDo: 0 };
  const gioHero = sapRaMat ? '' : chuTongVideo(thoiLuong, nn);
  const tachHero = [chuTachVideo(thoiLuong, nn), course.isAdmin ? chuThieuDo(thoiLuong, nn) : ''].filter(Boolean).join(' · ');
  const thangHero = thangCapNhat((course as { updatedAt?: string }).updatedAt, nn);
  const metaHero: Array<{ key: string; icon: ReactNode; chu: string; moTa?: string }> = [
    ...(course.level
      ? [
          {
            key: 'level',
            icon: <BarChart3 size={16} />,
            chu: c.capDo[course.level] ?? course.level,
          },
        ]
      : []),
    ...(soChuong > 0 ? [{ key: 'chapters', icon: <Layers size={16} />, chu: t.soChuong(soChuong) }] : []),
    ...(soBai > 0
      ? [
          {
            key: 'lessons',
            icon: <BookOpen size={16} />,
            chu: sapRaMat ? t.soBaiDuKien(soBai) : t.soBai(soBai),
          },
        ]
      : []),
    ...(gioHero
      ? [
          {
            key: 'video',
            icon: <Clock size={16} />,
            chu: gioHero,
            moTa: tachHero,
          },
        ]
      : []),
    ...(thangHero
      ? [
          {
            key: 'updated',
            icon: <Calendar size={16} />,
            chu: k.capNhat(thangHero),
          },
        ]
      : []),
  ];

  const giaGoc = Number(course.price) || 0;
  const giaGiam =
    isPaidCourse &&
    course.discountPrice &&
    Number(course.discountPrice) > 0 &&
    Number(course.discountPrice) < giaGoc
      ? Number(course.discountPrice)
      : null;
  const dongChinhMobile = coQuyenHoc
    ? phanTramTienDo > 0
      ? c.tienDo(phanTramTienDo)
      : c.batDau
    : accessType === 'FREE'
      ? c.mienPhi
      : accessType === 'PRO'
        ? k.danhChoPro
        : dinhGiaVnd(giaGiam ?? giaGoc);

  const phim = phimKhoa(course.slug);
  const moTaHtml = course.description ? goMaHoaKep(pickLang(course.description, locale).trim()) : '';

  const labVaDuAn = (
    <>
      <PhongLabV2 slug={course.slug} locale={locale} />
      <LuyenPhongVanV2 slug={course.slug} locale={locale} />
      <DuAnKhoaV2 courseSlug={course.slug} locale={locale} baiTheoSlug={baiTheoSlug} />
    </>
  );

  return (
    <div className={`${v2s.vungChu} min-h-screen bg-ct-canvas pb-24 pt-20 text-ct-text sm:pt-24 lg:pb-20`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-12">
          {/* ── Hero (cột trái hàng 1) ── */}
          <header className="min-w-0 lg:col-start-1 lg:row-start-1">
            <nav aria-label="Breadcrumb" className="text-ct-xs text-ct-text-3">
              <ol className="flex min-w-0 items-center gap-1.5">
                <li className="shrink-0">
                  <Link
                    href={isAcademy ? '/academy' : '/courses'}
                    className="ct-anim ct-focus rounded-ct-xs transition-colors duration-[120ms] hover:text-ct-text max-lg:-my-2.5 max-lg:inline-flex max-lg:min-h-10 max-lg:items-center"
                  >
                    {isAcademy ? k.fptuAcademy : c.duongDan}
                  </Link>
                </li>
                <li aria-hidden="true" className="shrink-0">
                  /
                </li>
                <li aria-current="page" title={tenKhoa} className="min-w-0 truncate text-ct-text-2">
                  {isAcademy && course.courseCode ? giaiMa(course.courseCode) : tenKhoa}
                </li>
              </ol>
            </nav>

            {(eyebrowMuc.length > 0 || sapRaMat || dangSoan) && (
              <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-xs text-ct-text-3">
                {eyebrowMuc.map((muc, i) => (
                  <Fragment key={`${muc}-${i}`}>
                    {i > 0 && <span aria-hidden="true">·</span>}
                    <span>{muc}</span>
                  </Fragment>
                ))}
                {sapRaMat ? (
                  <Badge tone="accent">{c.sapRaMat}</Badge>
                ) : dangSoan ? (
                  <Badge tone="warning" title={c.dangSoanGiaiThich}>
                    {c.dangSoan}
                  </Badge>
                ) : null}
              </div>
            )}

            <h1 className="mt-2 break-words text-ct-h1 font-semibold text-ct-text [text-wrap:balance]">
              {tenKhoa}
            </h1>

            {moTaNgan && (
              <p className="mt-3 line-clamp-3 max-w-[64ch] break-words text-ct-body-lg text-ct-text-2">
                {moTaNgan}
              </p>
            )}

            {metaHero.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-sm tabular-nums text-ct-text-2">
                {metaHero.map((m, i) => (
                  <Fragment key={m.key}>
                    {i > 0 && (
                      <span aria-hidden="true" className="text-ct-text-3">
                        ·
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5" title={m.moTa || undefined}>
                      <span aria-hidden="true" className="shrink-0 text-ct-text-3">
                        {m.icon}
                      </span>
                      <span>{m.chu}</span>
                    </span>
                  </Fragment>
                ))}
              </div>
            )}

            {hienNenTang && prereqs.length > 0 && (
              <div className="mt-6 flex items-start gap-3 rounded-ct-md border border-ct-border bg-ct-surface p-3 text-ct-sm">
                <GraduationCap
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-ct-accent-text"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-ct-text-2">
                    <span>{k.giaDinhTruoc} </span>
                    {prereqs.map((p, idx) => (
                      <Fragment key={p.slug}>
                        {idx > 0 && <span>, </span>}
                        <Link
                          href={`/courses/${p.slug}`}
                          className="ct-focus rounded-ct-xs font-medium text-ct-text underline-offset-4 hover:underline"
                        >
                          {giaiMa(pickLang(p.title, locale))}
                        </Link>
                      </Fragment>
                    ))}
                    <span>.</span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <Link
                      href={`/courses/${prereqs[0]!.slug}`}
                      className="ct-focus inline-flex min-h-10 items-center rounded-ct-xs font-medium text-ct-accent-text underline-offset-4 hover:underline lg:min-h-8"
                    >
                      {k.hocNenTangTruoc}
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="max-lg:min-h-10"
                      onClick={() => {
                        acknowledgePrereq(course.slug);
                        setHienNenTang(false);
                      }}
                    >
                      {k.daCoNenTang}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {dangSoan && bg && (
              <div className="mt-4 flex gap-3 rounded-ct-md border border-ct-border bg-ct-surface p-3 text-ct-sm text-ct-text-2">
                <Hourglass
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-ct-warning"
                />
                <p className="min-w-0">
                  <span className="font-semibold text-ct-text">{t.dangSoanTieuDe}</span>{' '}
                  {t.dangSoanMoTa(bg.soBaiDaSoan, bg.soBai)}
                </p>
              </div>
            )}
          </header>

          {/* ── Thẻ đăng ký / tiến độ (mobile: ngay sau hero; desktop: cột phải sticky) ── */}
          <aside className="mt-8 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:mt-0 lg:sticky lg:top-24">
            <TheDangKyV2
              course={course}
              nn={nn}
              t={t}
              c={c}
              k={k}
              tenKhoa={tenKhoa}
              soChuong={soChuong}
              soBai={soBai}
              giayVideo={giayVideo}
              soQuiz={soQuiz}
              bg={bg}
              sapRaMat={sapRaMat}
              khungSRM={khungSRM}
              accessType={accessType}
              isPaidCourse={isPaidCourse}
              isCodeCourse={isCodeCourse}
              coQuyenHoc={coQuyenHoc}
              canNhapLaiMa={canNhapLaiMa}
              phanTramTienDo={phanTramTienDo}
              baiXong={baiXong}
              baiTiepTheoTen={baiTiepTheoTen}
              isAuthenticated={isAuthenticated}
              isAdminViewer={isAdminViewer}
              coNutChinh={coNutChinh}
              nhanNutChinh={nhanNutChinh}
              dangXuLyChinh={dangXuLyChinh}
              onBamChinh={onBamChinh}
              nutChinhRef={nutChinhRef}
              activatingCode={activatingCode}
              accessCode={accessCode}
              setAccessCode={setAccessCode}
              codeError={codeError}
              setCodeError={setCodeError}
              handleActivateCode={handleActivateCode}
            />
          </aside>

          {/* ── Các phần nội dung (cột trái hàng 2) ── */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            {/* 1. Bạn sẽ học được gì */}
            {danhSachHocDuoc.length > 0 && (
              <section aria-labelledby="hoc-duoc-v2" className="mt-12">
                <h2 id="hoc-duoc-v2" className="text-ct-h3 font-semibold text-ct-text">
                  {k.banSeHocDuocGi}
                </h2>
                <ul
                  className={cn(
                    'mt-5 grid gap-x-8 gap-y-3',
                    nenMotCot(danhSachHocDuoc) ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2',
                  )}
                >
                  {danhSachHocDuoc.map((item, i) => (
                    <li key={i} className="flex gap-3 text-ct-sm text-ct-text-2">
                      <Check
                        size={16}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-ct-success"
                      />
                      <span className="min-w-0 break-words">{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="empty:hidden [&>a]:mt-6 [&>section]:mt-12">{labVaDuAn}</div>
              </section>
            )}

            {/* 2. Nội dung khoá học */}
            <MucLucV2
              course={course}
              locale={locale}
              nn={nn}
              t={t}
              c={c}
              k={k}
              sections={sections}
              soChuong={soChuong}
              soBai={soBai}
              giayVideo={giayVideo}
              sapRaMat={sapRaMat}
              coQuyenHoc={coQuyenHoc}
              tienDo={tienDo}
              isAuthenticated={isAuthenticated}
              baiXong={baiXong}
              laBaiXong={laBaiXong}
              expandedSections={expandedSections}
              setExpandedSections={setExpandedSections}
              toggleSection={toggleSection}
              duongBai={duongBai}
              soGopY={soGopY}
              requirementsList={danhSachYeuCau}
              whatYouLearnList={danhSachHocDuoc}
              onMoBaiSoDo={onMoBaiSoDo}
              khoiDauPhu={
                danhSachHocDuoc.length === 0 ? (
                  <div className="mb-12 empty:hidden [&>section:not(:first-child)]:mt-12">{labVaDuAn}</div>
                ) : undefined
              }
              className={danhSachHocDuoc.length > 0 ? PHAN_CACH_MUC : 'mt-12'}
            />

            {/* 3. Phim giới thiệu */}
            {phim && (
              <section aria-labelledby="phim-khoa-v2" className={PHAN_CACH_MUC}>
                <h2 id="phim-khoa-v2" className="text-ct-h3 font-semibold text-ct-text">
                  {k.phimGioiThieu}
                </h2>
                <figure className="mt-5">
                  <div className="overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface-2">
                    <video
                      src={phim.src}
                      poster={phim.poster}
                      className="block aspect-video w-full"
                      controls
                      playsInline
                      preload="none"
                      aria-label={k.phimGioiThieuNhan}
                    />
                  </div>
                  <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-ct-xs tabular-nums text-ct-text-3">
                    <span>{k.phimChuThich(phim.phut)}</span>
                    <span>{k.phimPhu}</span>
                  </figcaption>
                </figure>
              </section>
            )}

            {/* 4. Mô tả khoá học */}
            {moTaHtml && (
              <section aria-labelledby="mo-ta-v2" className={PHAN_CACH_MUC}>
                <h2 id="mo-ta-v2" className="text-ct-h3 font-semibold text-ct-text">
                  {t.moTa}
                </h2>
                <div className={cn(v2s.moTaV2, 'mt-5 max-w-[72ch]')}>
                  <CourseDescription html={moTaHtml} />
                </div>
              </section>
            )}

            {/* 5. Yêu cầu đầu vào */}
            {danhSachYeuCau.length > 0 && (
              <section aria-labelledby="yeu-cau-v2" className={PHAN_CACH_MUC}>
                <h2 id="yeu-cau-v2" className="text-ct-h3 font-semibold text-ct-text">
                  {t.yeuCau}
                </h2>
                <ul className="mt-5 max-w-[72ch] space-y-2.5">
                  {danhSachYeuCau.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-ct-sm text-ct-text-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ct-text-3"
                      />
                      <span className="min-w-0 break-words">{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* 6. Khoá liên quan */}
            <KhoaLienQuanV2
              course={course}
              locale={locale}
              nn={nn}
              c={c}
              k={k}
              isAcademy={isAcademy}
              prereqs={prereqs}
            />

            {/* 7. Đánh giá */}
            {(reviews.length > 0 || canReview) && (
              <section aria-labelledby="danh-gia-v2" className={PHAN_CACH_MUC}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 id="danh-gia-v2" className="text-ct-h3 font-semibold text-ct-text">
                      {t.danhGia}
                    </h2>
                    {displayReviewCount > 0 && displayAvgRating > 0 && (
                      <div className="mt-1 flex items-center gap-2 text-ct-sm tabular-nums text-ct-text-3">
                        <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              className={
                                i < Math.round(displayAvgRating)
                                  ? 'fill-current text-ct-warning'
                                  : 'text-ct-border-strong'
                              }
                            />
                          ))}
                        </span>
                        <span>
                          {en
                            ? displayAvgRating.toFixed(1)
                            : displayAvgRating.toFixed(1).replace('.', ',')}{' '}
                          · {t.danhGiaDem(displayReviewCount)}
                        </span>
                      </div>
                    )}
                  </div>

                  {canReview && (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-expanded={moFormDanhGia}
                      onClick={() => setMoFormDanhGia((v) => !v)}
                      className="max-lg:min-h-10"
                    >
                      {k.vietDanhGia}
                    </Button>
                  )}
                </div>

                {canReview && moFormDanhGia && (
                  <div className="mt-4 max-w-[72ch] rounded-ct-lg border border-ct-border bg-ct-surface p-4">
                    <p className="text-ct-sm font-medium text-ct-text">{t.danhGiaCuaBan}</p>
                    <div className="mt-2 flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => {
                        const val = i + 1;
                        return (
                          <button
                            key={val}
                            type="button"
                            onMouseEnter={() => setReviewHover(val)}
                            onMouseLeave={() => setReviewHover(0)}
                            onClick={() => setReviewRating(val)}
                            aria-label={t.saoNhan(val)}
                            aria-pressed={reviewRating === val}
                            className="ct-focus inline-flex h-10 w-10 items-center justify-center rounded-ct-xs"
                          >
                            <Star
                              size={22}
                              aria-hidden="true"
                              className={cn(
                                'ct-anim transition-colors duration-[120ms]',
                                val <= (reviewHover || reviewRating)
                                  ? 'fill-current text-ct-warning'
                                  : 'text-ct-border-strong',
                              )}
                            />
                          </button>
                        );
                      })}
                      {reviewRating > 0 && (
                        <span className="ml-2 text-ct-xs tabular-nums text-ct-text-3">
                          {reviewRating}/5
                        </span>
                      )}
                    </div>

                    <label htmlFor={reviewTextareaId} className="sr-only">
                      {t.danhGiaCuaBan}
                    </label>
                    <textarea
                      id={reviewTextareaId}
                      rows={3}
                      value={reviewContent}
                      onChange={(e) => setReviewContent(e.target.value)}
                      placeholder={t.goiYDanhGia}
                      className="ct-anim mt-3 w-full rounded-ct-sm border border-ct-border bg-ct-surface px-3 py-2.5 text-ct-sm text-ct-text transition-colors duration-[120ms] placeholder:text-ct-text-3 focus:border-ct-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
                    />
                    <div className="mt-3">
                      <Button
                        variant="secondary"
                        size="md"
                        loading={submittingReview}
                        disabled={reviewRating < 1}
                        onClick={() => void submitReview()}
                      >
                        {t.guiDanhGia}
                      </Button>
                    </div>
                  </div>
                )}

                {reviews.length > 0 && (
                  <ul className="mt-5 divide-y divide-ct-border">
                    {reviews.map((review) => (
                      <li key={review.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex items-center gap-3">
                          <AnhNguoiDung src={review.userAvatar} ten={review.userFullName} co={36} muc={docMuc(review)} tinh={review.tinh} anDau />
                          <div className="min-w-0 flex-1">
                            <p className="text-ct-sm font-medium text-ct-text">
                              <TenNguoiDung ten={review.userFullName} muc={docMuc(review)} tinh={review.tinh} />
                            </p>
                            <div
                              className="mt-0.5 flex items-center gap-0.5"
                              role="img"
                              aria-label={t.saoNhan(review.rating)}
                            >
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  size={14}
                                  aria-hidden="true"
                                  className={
                                    i < review.rating
                                      ? 'fill-current text-ct-warning'
                                      : 'text-ct-border-strong'
                                  }
                                />
                              ))}
                            </div>
                          </div>
                          <span className="shrink-0 text-ct-xs tabular-nums text-ct-text-3">
                            {new Date(review.createdAt).toLocaleDateString(en ? 'en-GB' : 'vi-VN')}
                          </span>
                        </div>
                        {review.title && (
                          <p className="mt-2 max-w-[72ch] break-words text-ct-sm font-medium text-ct-text">
                            {giaiMa(review.title)}
                          </p>
                        )}
                        {review.content && (
                          <p className="mt-1.5 max-w-[72ch] break-words text-ct-sm text-ct-text-2">
                            {giaiMa(review.content)}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </div>
        </div>
        {cuoiTrang}
      </div>

      {coNutChinh && (
        <ThanhCtaMobileV2
          nutChinhRef={nutChinhRef}
          dongChinh={dongChinhMobile}
          tenKhoa={tenKhoa}
          nhanNut={nhanNutChinh}
          dangXuLy={dangXuLyChinh}
          onBam={onBamChinh}
        />
      )}
    </div>
  );
}

function KhoaLienQuanV2({
  course,
  locale,
  nn,
  c,
  k,
  isAcademy,
  prereqs,
}: {
  course: Course;
  locale: 'vi' | 'en';
  nn: NgonNgu;
  c: BoChu;
  k: BoChuKhoaV2;
  isAcademy: boolean;
  prereqs: PrereqCourse[];
}) {
  const soKy = !isAcademy ? (course.loTrinhKy ?? null) : null;
  const [trangThai, setTrangThai] = useState<'cho' | 'xong' | 'loi'>(() =>
    soKy != null ? 'cho' : 'xong',
  );
  const [ky, setKy] = useState<KyChuongTrinh | null>(null);

  useEffect(() => {
    if (soKy == null) {
      setKy(null);
      setTrangThai('xong');
      return;
    }
    let huy = false;
    setTrangThai('cho');
    coursesApi
      .getChuongTrinh()
      .then((res) => {
        if (huy) return;
        const duLieu = res.data?.data;
        const tim =
          duLieu?.nam.flatMap((n) => n.ky).find((item) => item.so === soKy) ?? null;
        setKy(tim);
        setTrangThai('xong');
      })
      .catch(() => {
        if (!huy) setTrangThai('loi');
      });
    return () => {
      huy = true;
    };
  }, [soKy]);
  const { profile: hoSoNganh } = useAcademyProfile();

  if (isAcademy) {
    const kyKhung = kyTheoKhung(hoSoNganh, course.courseCode);
    const kyAcademy = tenKyAcademy(kyKhung ? `Kỳ ${kyKhung}` : course.semesterName, c, locale);
    return (
      <div className={PHAN_CACH_MUC}>
        <p className="text-ct-sm text-ct-text-2">
          <span>
            {k.thuocAcademy}
            {kyAcademy ? ` · ${kyAcademy}` : ''} —{' '}
          </span>
          <Link
            href="/academy"
            className="ct-focus inline-flex min-h-10 items-center rounded-ct-xs font-medium text-ct-accent-text underline-offset-4 hover:underline lg:min-h-8"
          >
            {k.xemCaChuongTrinh}
          </Link>
        </p>
      </div>
    );
  }

  const cungKy = ky ? ky.mon.filter((m) => m.slug !== course.slug) : [];
  if (soKy == null) {
    if (prereqs.length === 0) return null;
    return (
      <div className={PHAN_CACH_MUC}>
        <DongNenHocTruoc prereqs={prereqs} locale={locale} k={k} />
      </div>
    );
  }

  if (trangThai === 'loi') return null;
  if (trangThai === 'xong' && cungKy.length === 0 && prereqs.length === 0) return null;

  const dongPhuKy = ky
    ? [chonNgonNgu(ky.ten, ky.tenEn, nn), c.khoa(cungKy.length)].filter(Boolean).join(' · ')
    : '';

  return (
    <section aria-labelledby="cung-ky-v2" className={PHAN_CACH_MUC}>
      <h2 id="cung-ky-v2" className="text-ct-h3 font-semibold text-ct-text">
        {k.cungHocKy(soKy)}
      </h2>
      {dongPhuKy && (
        <p className="mt-1 text-ct-sm tabular-nums text-ct-text-3">{dongPhuKy}</p>
      )}

      {prereqs.length > 0 && (
        <div className="mt-4">
          <DongNenHocTruoc prereqs={prereqs} locale={locale} k={k} />
        </div>
      )}

      {trangThai === 'cho' ? (
        <div
          aria-busy="true"
          className="mt-5 divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface"
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-[72px] bg-ct-surface-2" />
          ))}
        </div>
      ) : (
        cungKy.length > 0 && (
          <ol className="mt-5 divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface">
            {cungKy.map((m, idx) => (
              <HangKhoaV2
                key={m.id}
                m={m}
                nn={nn}
                c={c}
                so={m.loTrinhThuTu ?? idx + 1}
              />
            ))}
          </ol>
        )
      )}
    </section>
  );
}

/** Tên kỳ Academy theo ngôn ngữ giao diện: "Kỳ 3" ⇒ "Học kỳ 3" / "Term 3"; tên lạ ⇒ giữ nguyên. */
function tenKyAcademy(ten: string | null | undefined, c: BoChu, locale: 'vi' | 'en'): string {
  if (!ten) return '';
  const so = soKyAcademy(ten);
  return so != null ? c.hocKy(so) : giaiMa(pickLang(ten, locale));
}

function DongNenHocTruoc({
  prereqs,
  locale,
  k,
}: {
  prereqs: PrereqCourse[];
  locale: 'vi' | 'en';
  k: BoChuKhoaV2;
}) {
  return (
    <p className="text-ct-sm text-ct-text-2">
      <span>{k.nenHocTruoc}: </span>
      {prereqs.map((p, idx) => (
        <Fragment key={p.slug}>
          {idx > 0 && <span>, </span>}
          <Link
            href={`/courses/${p.slug}`}
            className="ct-focus inline-flex min-h-10 items-center rounded-ct-xs font-medium text-ct-accent-text underline-offset-4 hover:underline lg:min-h-8"
          >
            {giaiMa(pickLang(p.title, locale))}
          </Link>
        </Fragment>
      ))}
    </p>
  );
}
