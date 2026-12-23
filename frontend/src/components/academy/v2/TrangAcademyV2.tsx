'use client';

import { Fragment, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight } from 'lucide-react';
import type { Course, MonChuongTrinh, Semester } from '@/types';
import type { CatCombo, CatFaculty, CatMajor } from '@/data/academyCatalog';
import type { AcademyProfile } from '@/hooks/useAcademyProfile';
import { locMonMotKy, type NhomKy } from '@/components/academy/locTheoNganh';
import { CHU } from '@/components/courses/chuong-trinh/chu';
import { MucHocTiepV2 } from '@/components/courses/chuong-trinh/v2/TheKhoaV2';
import { useTienDo } from '@/components/courses/lo-trinh/chung';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/utils';
import {
  CHU_ACADEMY_V2,
  dinhSo,
  giaiMa,
  type BoChuAcademyV2,
  type NgonNgu,
} from './chuAcademyV2';
import DanhSachKyV2 from './DanhSachKyV2';
import KhoiNganhV2 from './KhoiNganhV2';
import TimMonV2 from './TimMonV2';
import s from './academyV2.module.css';
import TatCaMon from './TatCaMon';
import KhuNoiBatMon from '@/components/courses/noi-bat/KhuNoiBatMon';

export interface TrangAcademyV2Props {
  locale: 'en' | 'vi';
  semesters: Semester[];
  coursesBySemester: Record<number, Course[]>;
  loading: boolean;
  error: unknown;
  allCourses: Course[];
  nhomKy: NhomKy[];
  nhomKyHien: NhomKy[];
  leafActive: boolean;
  shownTotal: number;
  totalCourses: number;
  soKhoaCu: number;
  hienKhoaCu: boolean;
  doiHienKhoaCu: () => void;
  profile: AcademyProfile;
  needsOnboarding: boolean;
  faculty: CatFaculty | undefined;
  major: CatMajor | undefined;
  combo: CatCombo | undefined;
  isStudent: boolean;
  preset: { faculty: string; major: string } | null;
  clearPreset: () => void;
}

function sangMonChuongTrinh(course: Course, pct: number): MonChuongTrinh {
  return {
    id: course.id,
    slug: course.slug,
    title: giaiMa(course.title),
    courseCode: course.courseCode ?? null,
    shortDescription: course.shortDescription ? giaiMa(course.shortDescription) : null,
    thumbnailUrl: course.thumbnailUrl ?? null,
    price: course.price,
    discountPrice: course.discountPrice ?? null,
    isFree: course.isFree,
    level: course.level,
    language: course.language,
    totalLessons: course.totalLessons || 0,
    totalDurationSeconds: course.totalDurationSeconds || 0,
    thoiLuongThieu: course.thoiLuongThieu,
    totalStudents: course.totalStudents || 0,
    avgRating: course.avgRating || 0,
    totalReviews: course.totalReviews || 0,
    categoryName: course.categoryName ?? null,
    categorySlug: course.categorySlug ?? null,
    loTrinhKy: course.loTrinhKy ?? null,
    loTrinhThuTu: course.loTrinhThuTu ?? null,
    isEnrolled: true,
    progress: pct,
  };
}

export default function TrangAcademyV2({
  locale,
  semesters,
  coursesBySemester,
  loading,
  error,
  allCourses,
  nhomKyHien,
  leafActive,
  shownTotal,
  totalCourses,
  soKhoaCu,
  hienKhoaCu,
  doiHienKhoaCu,
  profile,
  needsOnboarding,
  faculty,
  major,
  combo,
  isStudent,
  preset,
  clearPreset,
}: TrangAcademyV2Props) {
  const nn: NgonNgu = locale === 'en' ? 'en' : 'vi';
  const c = CHU_ACADEMY_V2[nn];
  const cCourses = CHU[nn];

  const { tienDo } = useTienDo();
  const [xemTatCa, setXemTatCa] = useState(false);

  useEffect(() => {
    if (!leafActive && xemTatCa) {
      setXemTatCa(false);
    }
  }, [leafActive, xemTatCa]);

  const tongBai = useMemo(
    () => allCourses.reduce((sum, item) => sum + (item.totalLessons || 0), 0),
    [allCourses],
  );

  // Chế độ "Xem mọi môn" tạm thời khi sinh viên đã chọn ngành: dựng danh sách kỳ chưa lọc như mặc định.
  const nhomKyTatCa = useMemo<NhomKy[]>(
    () =>
      semesters.map((sem) => ({
        id: sem.id,
        name: sem.name,
        code: sem.code,
        description: sem.description,
        mon: locMonMotKy(
          coursesBySemester[sem.id] ?? allCourses.filter((item) => item.semesterId === sem.id),
          null,
          {},
        ),
      })),
    [semesters, coursesBySemester, allCourses],
  );

  const dangLocThucTe = leafActive && !xemTatCa;
  const nhomKyDangDung = leafActive && xemTatCa ? nhomKyTatCa : nhomKyHien;
  const soKhoaCuDangDung = leafActive && xemTatCa ? 0 : soKhoaCu;

  const dangHoc = useMemo<MonChuongTrinh[]>(() => {
    return allCourses
      .filter((item) => {
        const td = tienDo[item.slug];
        return Boolean(td && td.pct > 0 && td.pct < 100);
      })
      .sort((a, b) => {
        const ta = tienDo[a.slug]?.truyCap ? Date.parse(tienDo[a.slug]!.truyCap!) : 0;
        const tb = tienDo[b.slug]?.truyCap ? Date.parse(tienDo[b.slug]!.truyCap!) : 0;
        return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
      })
      .slice(0, 3)
      .map((item) => sangMonChuongTrinh(item, tienDo[item.slug]!.pct));
  }, [allCourses, tienDo]);

  const coLoi = Boolean(error) && semesters.length === 0;

  return (
    <div className="min-h-screen bg-ct-canvas pb-20 pt-20 text-ct-text sm:pt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <DauTrangAcademyV2
          soKy={semesters.length}
          soMon={totalCourses || allCourses.length}
          soBai={tongBai}
          loading={loading}
          coLoi={coLoi}
          nn={nn}
          c={c}
        />

        {!coLoi && (
          <KhoiNganhV2
            nn={nn}
            c={c}
            profile={profile}
            needsOnboarding={needsOnboarding}
            faculty={faculty}
            major={major}
            combo={combo}
            isStudent={isStudent}
            leafActive={leafActive}
            shownTotal={shownTotal}
            totalCourses={totalCourses || allCourses.length}
            loading={loading}
            preset={preset}
            clearPreset={clearPreset}
            xemTatCa={xemTatCa}
            onDoiXemTatCa={setXemTatCa}
          />
        )}

        {dangHoc.length > 0 && (
          <section aria-labelledby="academy-hoc-tiep" className="mt-8">
            <h2
              id="academy-hoc-tiep"
              className="font-ct-heading text-ct-h4 font-semibold text-ct-text"
            >
              {c.hocTiep}
            </h2>
            <ul className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {dangHoc.map((m) => (
                <MucHocTiepV2 key={m.id} td={tienDo[m.slug]} m={m} nn={nn} c={cCourses} />
              ))}
            </ul>
          </section>
        )}

        {/* Giai đoạn 7b: khu "Môn nổi bật / Hot mùa thi / Nâng cao" kiểu trang khuyến mãi (mọi môn miễn phí). */}
        {!coLoi && !loading && (
          <KhuNoiBatMon allCourses={allCourses} semesters={semesters} nn={nn} c={cCourses} className="mt-10 sm:mt-12" />
        )}

        {coLoi ? (
          <main className="mt-8">
            <EmptyState
              icon={<AlertCircle />}
              title={c.loiTai}
              action={
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    if (typeof window !== 'undefined') window.location.reload();
                  }}
                >
                  {c.thuLai}
                </Button>
              }
              className="rounded-ct-lg border border-ct-border bg-ct-surface"
            />
          </main>
        ) : loading ? (
          <KhungChoAcademyV2 c={c} />
        ) : (
          <>
            <TimMonV2
              allCourses={allCourses}
              soKhoaCu={soKhoaCuDangDung}
              hienKhoaCu={hienKhoaCu}
              doiHienKhoaCu={doiHienKhoaCu}
              nn={nn}
              c={c}
            />

            <main>
              <DanhSachKyV2
                nhomKyHien={nhomKyDangDung}
                dangLoc={dangLocThucTe}
                tienDo={tienDo}
                nn={nn}
                c={c}
              />
            </main>
            <TatCaMon semesters={semesters} coursesBySemester={coursesBySemester} nn={nn} className="mt-12" />
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── A. Đầu trang ───────────────────────────── */

function DauTrangAcademyV2({
  soKy,
  soMon,
  soBai,
  loading,
  coLoi,
  nn,
  c,
}: {
  soKy: number;
  soMon: number;
  soBai: number;
  loading: boolean;
  coLoi: boolean;
  nn: NgonNgu;
  c: BoChuAcademyV2;
}) {
  const thongKe: Array<[string, string]> = [
    [dinhSo(soKy, nn), c.nhanHocKyThongKe],
    [dinhSo(soMon, nn), c.nhanMonThongKe],
    [dinhSo(soBai, nn), c.nhanBaiThongKe],
  ];

  return (
    <header>
      <nav aria-label={c.dieuHuongDuongDan} className="mb-1.5 hidden text-ct-xs text-ct-text-3 sm:block">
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
            {c.fptuAcademy}
          </li>
        </ol>
      </nav>

      <h1 className="font-ct-heading text-ct-h1 font-semibold text-ct-text [text-wrap:balance]">
        {c.tieuDe}
      </h1>

      <p className="mt-2 line-clamp-2 max-w-[68ch] text-ct-body text-ct-text-2 sm:mt-3">
        {c.loiDan}
      </p>

      {loading ? (
        !coLoi ? (
          <div
            className="mt-2.5 h-5 w-72 max-w-full rounded-ct-xs bg-ct-surface-2 sm:mt-4"
            aria-hidden="true"
          />
        ) : null
      ) : !coLoi ? (
        <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-sm tabular-nums text-ct-text-2 sm:mt-4">
          {thongKe.map(([gt, nhan], idx) => (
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
      ) : null}

      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-ct-sm text-ct-text-2 sm:mt-4">
        <span>{c.khongHocFpt}</span>
        <Link
          href="/courses"
          className="ct-focus inline-flex items-center gap-1 rounded-ct-xs font-medium text-ct-accent-text underline-offset-4 hover:underline max-lg:min-h-10 max-lg:-my-2.5"
        >
          <span>{c.xemKhoaHoc}</span>
          <ArrowRight size={16} aria-hidden="true" className="shrink-0" />
        </Link>
      </p>
    </header>
  );
}

/* ───────────────────────────── E. Khung chờ ───────────────────────────── */

function KhungChoAcademyV2({ c }: { c: BoChuAcademyV2 }) {
  return (
    <div aria-busy="true" aria-live="polite" className="mt-6 sm:mt-8">
      <p className="sr-only">{c.dangTai}</p>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="h-10 w-full rounded-ct-sm bg-ct-surface-2 lg:w-96" />
      </div>

      <div className="mt-4 lg:mt-8 lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10">
        <div className="hidden space-y-1 lg:block">
          <div className="mb-2 h-4 w-16 rounded-ct-xs bg-ct-surface-2" />
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="h-[34px] w-full rounded-ct-sm bg-ct-surface-2" />
          ))}
        </div>

        <div className="min-w-0">
          <div className="mb-4 flex gap-2 overflow-hidden lg:hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 w-20 shrink-0 rounded-full bg-ct-surface-2" />
            ))}
          </div>

          <div className="h-4 w-28 rounded-ct-xs bg-ct-surface-2" />
          <div className="mt-2 h-7 w-44 rounded-ct-sm bg-ct-surface-2" />

          <ul
            className={cn(
              s.luoiMon,
              'mt-4 divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface xl:grid xl:grid-cols-2 xl:divide-y-0',
            )}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <li
                key={i}
                className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-3 px-3 py-2 sm:grid-cols-[144px_minmax(0,1fr)_auto] sm:gap-4 sm:px-4"
              >
                <div className="aspect-video w-full rounded-ct-sm bg-ct-surface-2" />
                <div className="space-y-2">
                  <div className="h-3 w-16 rounded-ct-xs bg-ct-surface-2" />
                  <div className="h-4 w-4/5 rounded-ct-xs bg-ct-surface-2" />
                  <div className="h-3 w-20 rounded-ct-xs bg-ct-surface-2" />
                </div>
                <div className="hidden h-5.5 w-16 rounded-full bg-ct-surface-2 sm:block" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
