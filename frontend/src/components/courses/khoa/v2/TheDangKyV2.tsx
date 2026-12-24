'use client';

import { useId, type ReactNode, type RefObject } from 'react';
import {
  Award,
  CirclePlay as PlayCircle,
  CodeXml as Code2,
  FileCode2,
  Globe,
  Layers,
  ListChecks,
  Play,
  Presentation,
} from 'lucide-react';
import type { BaoGomKhoa, Course } from '@/types';
import { COURSE_PAYMENT_ENABLED } from '@/lib/featureFlags';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { AnhBia } from '@/components/courses/chuong-trinh/KhoaHoc';
import { type BoChu, type NgonNgu } from '@/components/courses/chuong-trinh/chu';
import type { CHU_KHOA } from '@/components/courses/chuong-trinh/chuKhoa';
import { dinhGiaVnd, type BoChuKhoaV2 } from './chuKhoaV2';
import v2s from './v2.module.css';
import { chuTachVideo, chuThieuDo, chuTongVideo } from '@/lib/thoiLuongKhoa';

const BAN_KINH_VONG = 24;
const CHU_VI_VONG = 2 * Math.PI * BAN_KINH_VONG;

export interface TheDangKyV2Props {
  course: Course;
  nn: NgonNgu;
  t: (typeof CHU_KHOA)[NgonNgu];
  c: BoChu;
  k: BoChuKhoaV2;
  tenKhoa: string;
  soChuong: number;
  soBai: number;
  giayVideo: number;
  soQuiz: number;
  bg: BaoGomKhoa | null;
  sapRaMat: boolean;
  khungSRM: { soChuongDuKien?: number; soBaiDuKien?: number };
  accessType: string;
  isPaidCourse: boolean;
  isCodeCourse: boolean;
  coQuyenHoc: boolean;
  canNhapLaiMa: boolean;
  phanTramTienDo: number;
  baiXong: Set<number>;
  baiTiepTheoTen: string | null;
  isAuthenticated: boolean;
  isAdminViewer: boolean;
  coNutChinh: boolean;
  nhanNutChinh: string;
  dangXuLyChinh: boolean;
  onBamChinh: () => void;
  nutChinhRef: RefObject<HTMLButtonElement | null>;
  activatingCode: boolean;
  accessCode: string;
  setAccessCode: (v: string) => void;
  codeError: string;
  setCodeError: (v: string) => void;
  handleActivateCode: () => Promise<void>;
}

export function TheDangKyV2({
  course,
  nn,
  t,
  c,
  k,
  tenKhoa,
  soChuong,
  soBai,
  giayVideo,
  soQuiz,
  bg,
  sapRaMat,
  khungSRM,
  accessType,
  isPaidCourse,
  isCodeCourse,
  coQuyenHoc,
  canNhapLaiMa,
  phanTramTienDo,
  baiXong,
  baiTiepTheoTen,
  isAuthenticated,
  isAdminViewer,
  coNutChinh,
  nhanNutChinh,
  dangXuLyChinh,
  onBamChinh,
  nutChinhRef,
  activatingCode,
  accessCode,
  setAccessCode,
  codeError,
  setCodeError,
  handleActivateCode,
}: TheDangKyV2Props) {
  const codeInputId = useId();
  const codeErrorId = `${codeInputId}-loi`;

  const giaGoc = Number(course.price) || 0;
  const giaGiam =
    isPaidCourse &&
    course.discountPrice &&
    Number(course.discountPrice) > 0 &&
    Number(course.discountPrice) < giaGoc
      ? Number(course.discountPrice)
      : null;
  const giaCuoi = giaGiam ?? giaGoc;
  const phanTramGiam =
    giaGiam != null && giaGoc > 0 ? Math.round((1 - giaGiam / giaGoc) * 100) : 0;

  const hienGiaMienPhi = !sapRaMat && !coQuyenHoc && !canNhapLaiMa && accessType === 'FREE';
  const hienGiaTraPhi =
    !sapRaMat && !coQuyenHoc && !canNhapLaiMa && isPaidCourse && COURSE_PAYMENT_ENABLED;
  const hienGiaMa = !sapRaMat && !coQuyenHoc && !canNhapLaiMa && isCodeCourse;
  const hienPro = !sapRaMat && !coQuyenHoc && !canNhapLaiMa && accessType === 'PRO';
  const hienKhoiTren =
    sapRaMat || hienPro || coQuyenHoc || hienGiaMienPhi || hienGiaTraPhi || hienGiaMa || coNutChinh;

  const hienFormMa = !sapRaMat && !coQuyenHoc && (isPaidCourse || isCodeCourse || canNhapLaiMa);
  const laNutChinhMa = isCodeCourse || canNhapLaiMa || !COURSE_PAYMENT_ENABLED;

  const thoiLuong = course.thoiLuong ?? { giay: giayVideo, giayVi: giayVideo, giayEn: 0, soVideo: 0, soDaDo: 0 };
  const thoiLuongGom = sapRaMat ? '' : chuTongVideo(thoiLuong, nn);
  const tachGom = [chuTachVideo(thoiLuong, nn), course.isAdmin ? chuThieuDo(thoiLuong, nn) : ''].filter(Boolean).join(' · ');
  const mucBaoGom: Array<{ key: string; icon: ReactNode; chu: string; phu?: string }> = [
    ...(soChuong > 0 || soBai > 0
      ? [{ key: 'cb', icon: <Layers size={16} />, chu: k.gomChuongBai(soChuong, soBai, sapRaMat) }]
      : []),
    ...(thoiLuongGom
      ? [{ key: 'vid', icon: <PlayCircle size={16} />, chu: thoiLuongGom, phu: tachGom }]
      : []),
    ...(bg && bg.soBaiSlide > 0
      ? [{ key: 'slide', icon: <Presentation size={16} />, chu: k.gomSlide(bg.soBaiSlide) }]
      : []),
    ...(soQuiz > 0
      ? [{ key: 'quiz', icon: <ListChecks size={16} />, chu: k.gomQuiz(soQuiz) }]
      : []),
    ...(bg && bg.soBaiCodeLab > 0
      ? [{ key: 'lab', icon: <Code2 size={16} />, chu: k.gomCodeLab(bg.soBaiCodeLab) }]
      : []),
    ...(bg && bg.soDeFE > 0
      ? [{ key: 'fe', icon: <Award size={16} />, chu: k.gomDeFE(bg.soDeFE) }]
      : []),
    ...(bg && bg.soDePE > 0
      ? [{ key: 'pe', icon: <FileCode2 size={16} />, chu: k.gomDePE(bg.soDePE) }]
      : []),
    ...(course.language
      ? [{ key: 'lang', icon: <Globe size={16} />, chu: k.giangDayBang(course.language) }]
      : []),
  ];

  const offsetVong = CHU_VI_VONG * (1 - phanTramTienDo / 100);

  return (
    <section
      id="dang-ky"
      aria-label={t.dangKy}
      className={cn(
        v2s.neo,
        'overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface shadow-ct-1',
      )}
    >
      <div className="relative hidden aspect-video border-b border-ct-border bg-ct-surface-2 lg:block">
        <AnhBia
          m={{ thumbnailUrl: course.thumbnailUrl ?? null, courseCode: course.courseCode ?? null }}
          ten={tenKhoa}
          rong="380px"
          className={`${v2s.anhBia} absolute inset-0 h-full w-full object-cover`}
        />
      </div>

      <div className="p-5">
        {sapRaMat ? (
          <div className="rounded-ct-md bg-ct-surface-2 p-3 text-ct-sm text-ct-text-2">
            {t.sapRaMatMoTa(khungSRM.soChuongDuKien ?? soChuong, khungSRM.soBaiDuKien ?? soBai)}
          </div>
        ) : coQuyenHoc ? (
          <div className="flex items-center gap-3.5">
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={phanTramTienDo}
              aria-label={c.tienDo(phanTramTienDo)}
              className="relative grid h-14 w-14 shrink-0 place-items-center"
            >
              <svg viewBox="0 0 56 56" aria-hidden="true" className="h-14 w-14 -rotate-90">
                <circle
                  cx="28"
                  cy="28"
                  r={BAN_KINH_VONG}
                  fill="none"
                  stroke="var(--c-surface-3)"
                  strokeWidth="4"
                />
                {phanTramTienDo > 0 && (
                  <circle
                    cx="28"
                    cy="28"
                    r={BAN_KINH_VONG}
                    fill="none"
                    stroke="var(--c-accent)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={CHU_VI_VONG}
                    strokeDashoffset={offsetVong}
                  />
                )}
              </svg>
              <span className="absolute text-ct-sm font-semibold tabular-nums text-ct-text">
                {phanTramTienDo}%
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-ct-sm font-medium tabular-nums text-ct-text">
                {baiXong.size > 0 && soBai > 0
                  ? k.baiDaXong(baiXong.size, soBai)
                  : c.tienDo(phanTramTienDo)}
              </p>
              {baiTiepTheoTen && (
                <p className="mt-0.5 line-clamp-2 break-words text-ct-xs text-ct-text-2">
                  {k.tiepTheo(baiTiepTheoTen)}
                </p>
              )}
              {isAdminViewer && phanTramTienDo === 0 && baiXong.size === 0 && (
                <p className="mt-1 text-ct-xs text-ct-text-3">{k.truyCapQuanTri}</p>
              )}
            </div>
          </div>
        ) : hienGiaMienPhi ? (
          <div>
            <p className="text-ct-h3 font-semibold tabular-nums text-ct-text">{c.mienPhi}</p>
            {course.mienPhiToi && (
              <p className="mt-1 text-ct-sm text-ct-text-2">
                {k.mienPhiToi(new Date(course.mienPhiToi).toLocaleDateString(nn === 'en' ? 'en-GB' : 'vi-VN'))}
              </p>
            )}
          </div>
        ) : hienPro ? (
          <p className="text-ct-h4 font-semibold text-ct-text">{k.danhChoPro}</p>
        ) : hienGiaTraPhi ? (
          <div className="flex flex-wrap items-baseline gap-2 tabular-nums">
            <span className="text-ct-h3 font-semibold text-ct-text">{dinhGiaVnd(giaCuoi)}</span>
            {giaGiam != null && (
              <span className="text-ct-sm text-ct-text-3 line-through">{dinhGiaVnd(giaGoc)}</span>
            )}
            {phanTramGiam > 0 && <Badge tone="success">-{phanTramGiam}%</Badge>}
          </div>
        ) : hienGiaMa ? (
          <p className="text-ct-h4 font-semibold text-ct-text">{k.canMaKichHoat}</p>
        ) : null}

        {!sapRaMat && coNutChinh && (
          <div className={cn((coQuyenHoc || hienPro || hienGiaMienPhi || hienGiaTraPhi || hienGiaMa) && 'mt-4')}>
            <Button
              ref={nutChinhRef as RefObject<HTMLButtonElement>}
              variant="primary"
              size="lg"
              fullWidth
              leftIcon={
                coQuyenHoc || accessType === 'FREE' ? (
                  <Play size={16} className="fill-current" />
                ) : undefined
              }
              loading={dangXuLyChinh}
              onClick={onBamChinh}
            >
              {nhanNutChinh}
            </Button>
            {!coQuyenHoc && accessType === 'FREE' && (
              <p className="mt-2 text-center text-ct-xs text-ct-text-3">
                {isAuthenticated ? k.ghiChuGhiDanh : k.ghiChuCanDangNhap}
              </p>
            )}
            {!coQuyenHoc && isPaidCourse && COURSE_PAYMENT_ENABLED && (
              <p className="mt-2 text-center text-ct-xs text-ct-text-3">{k.ghiChuPayos}</p>
            )}
          </div>
        )}

        {hienFormMa && (
          <div className={cn(hienKhoiTren && 'mt-4 border-t border-ct-border pt-4')}>
            <label htmlFor={codeInputId} className="block text-ct-sm font-medium text-ct-text">
              {canNhapLaiMa
                ? k.nhapLaiMaKichHoat
                : isCodeCourse
                  ? k.nhapMaKichHoat
                  : k.coMaKichHoat}
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id={codeInputId}
                type="text"
                autoComplete="off"
                spellCheck={false}
                maxLength={10}
                value={accessCode}
                onChange={(e) => {
                  setAccessCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10));
                  setCodeError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleActivateCode();
                }}
                placeholder={k.goiYMa}
                aria-invalid={Boolean(codeError) || undefined}
                aria-describedby={codeError ? codeErrorId : undefined}
                className="ct-anim h-10 min-w-0 flex-1 rounded-ct-sm border border-ct-border bg-ct-surface px-3 font-mono text-ct-sm uppercase tracking-widest text-ct-text transition-colors duration-[120ms] placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-ct-text-3 focus:border-ct-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
              />
              <Button
                variant={laNutChinhMa ? 'primary' : 'secondary'}
                size="md"
                onClick={() => void handleActivateCode()}
                loading={activatingCode}
              >
                {k.kichHoat}
              </Button>
            </div>
            {codeError && (
              <p id={codeErrorId} role="alert" className="mt-1.5 text-ct-xs text-ct-danger">
                {codeError}
              </p>
            )}
          </div>
        )}

        {mucBaoGom.length > 0 && (
          <div
            className={cn(
              (hienKhoiTren || hienFormMa) && 'mt-5 border-t border-ct-border pt-4',
            )}
          >
            <h2 className="text-ct-sm font-semibold text-ct-text">{k.khoaHocGom}</h2>
            <ul className="mt-3 space-y-2 text-ct-sm tabular-nums text-ct-text-2">
              {mucBaoGom.map((muc) => (
                <li key={muc.key} className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="shrink-0 text-ct-text-3">
                    {muc.icon}
                  </span>
                  <span className="min-w-0 break-words">
                    {muc.chu}
                    {muc.phu && <span className="block text-ct-xs text-ct-text-3">{muc.phu}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
