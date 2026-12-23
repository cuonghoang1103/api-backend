'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, X } from 'lucide-react';
import {
  CATALOG,
  getCatMajor,
  getFaculty,
  leafCourseCodes,
  type CatCombo,
  type CatFaculty,
  type CatMajor,
} from '@/data/academyCatalog';
import { useAcademyProfile, type AcademyProfile } from '@/hooks/useAcademyProfile';
import { useTuHtmlMayChu } from '@/hooks/useDangHydrate';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import type { BoChuAcademyV2, NgonNgu } from './chuAcademyV2';

const SESSION_DISMISS_KEY = 'academy.v2.anChonNganh';

type BuocChon = 'faculty' | 'major' | 'combo';

export interface KhoiNganhV2Props {
  nn: NgonNgu;
  c: BoChuAcademyV2;
  profile: AcademyProfile;
  needsOnboarding: boolean;
  faculty: CatFaculty | undefined;
  major: CatMajor | undefined;
  combo: CatCombo | undefined;
  isStudent: boolean;
  leafActive: boolean;
  shownTotal: number;
  totalCourses: number;
  loading: boolean;
  preset: { faculty: string; major: string } | null;
  clearPreset: () => void;
  xemTatCa: boolean;
  onDoiXemTatCa: (v: boolean) => void;
}

function nhanSongNgu(
  muc: { nameVi: string; name: string },
  nn: NgonNgu,
): { chinh: string; phu: string } {
  const chinh = nn === 'en' ? muc.name : muc.nameVi;
  const phu = muc.name !== muc.nameVi ? (nn === 'en' ? muc.nameVi : muc.name) : '';
  return { chinh, phu };
}

export default function KhoiNganhV2({
  nn,
  c,
  profile,
  needsOnboarding,
  major,
  combo,
  isStudent,
  leafActive,
  shownTotal,
  totalCourses,
  loading,
  preset,
  clearPreset,
  xemTatCa,
  onDoiXemTatCa,
}: KhoiNganhV2Props) {
  const { save, ready } = useAcademyProfile();

  const [daDocSession, setDaDocSession] = useState(false);
  const [daAnPhien, setDaAnPhien] = useState(false);
  const [buocChon, setBuocChon] = useState<BuocChon | null>(null);
  const [facultyId, setFacultyId] = useState<string | null>(null);
  const [majorId, setMajorId] = useState<string | null>(null);
  const [thongBaoSr, setThongBaoSr] = useState('');

  const khoiRef = useRef<HTMLDivElement>(null);
  const tieuDeBuocRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      setDaAnPhien(window.sessionStorage.getItem(SESSION_DISMISS_KEY) === '1');
    } catch {
      /* trình duyệt chặn bộ nhớ phiên */
    }
    setDaDocSession(true);
  }, []);

  // Quay về từ trang tư vấn (?tuvan=faculty.major): mở thẳng bước combo và cuộn khối vào vùng nhìn.
  useEffect(() => {
    if (!preset) return;
    const f = getFaculty(preset.faculty);
    const m = getCatMajor(preset.faculty, preset.major);
    if (f && m && m.combos.length > 0) {
      setFacultyId(f.id);
      setMajorId(m.id);
      setBuocChon('combo');
    } else if (f) {
      setFacultyId(f.id);
      setMajorId(null);
      setBuocChon('major');
    } else {
      setFacultyId(null);
      setMajorId(null);
      setBuocChon('faculty');
    }
    const id = window.requestAnimationFrame(() => {
      const giamChuyenDong =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      khoiRef.current?.scrollIntoView({
        behavior: giamChuyenDong ? 'auto' : 'smooth',
        block: 'start',
      });
    });
    return () => window.cancelAnimationFrame(id);
  }, [preset]);

  // Mỗi lần đổi bước chọn ngành: đưa tiêu điểm tới tiêu đề bước (không bẫy tiêu điểm).
  useEffect(() => {
    if (!buocChon) return;
    const id = window.requestAnimationFrame(() => {
      tieuDeBuocRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(id);
  }, [buocChon]);

  const ghiAnPhien = useCallback(() => {
    setDaAnPhien(true);
    try {
      window.sessionStorage.setItem(SESSION_DISMISS_KEY, '1');
    } catch {
      /* bỏ qua */
    }
  }, []);

  const moChon = useCallback((buoc: BuocChon) => {
    setFacultyId(null);
    setMajorId(null);
    setBuocChon(buoc);
  }, []);

  const dongKhoi = useCallback(() => {
    if (preset) clearPreset();
    if (needsOnboarding) ghiAnPhien();
    setBuocChon(null);
  }, [preset, clearPreset, needsOnboarding, ghiAnPhien]);

  const chonKhongPhaiSinhVien = useCallback(() => {
    save({ isStudent: false, faculty: null, major: null, combo: null });
    if (preset) clearPreset();
    setBuocChon(null);
  }, [save, preset, clearPreset]);

  const hoanTatChon = useCallback(
    (fId: string | null, mId: string | null, cId: string | null, tenDaChon: string) => {
      save({ isStudent: true, faculty: fId, major: mId, combo: cId });
      onDoiXemTatCa(false);
      if (preset) clearPreset();
      setBuocChon(null);
      setThongBaoSr(c.daChonNganhThongBao(tenDaChon));
    },
    [save, onDoiXemTatCa, preset, clearPreset, c],
  );

  const chonKhoi = getFaculty(facultyId);
  const chonNganh = getCatMajor(facultyId, majorId);

  const chonMotKhoi = (f: CatFaculty) => {
    setFacultyId(f.id);
    setMajorId(null);
    setBuocChon('major');
  };

  const chonMotNganh = (m: CatMajor) => {
    setMajorId(m.id);
    if (m.combos.length > 0) {
      setBuocChon('combo');
      return;
    }
    const ten = nn === 'en' ? m.name : m.nameVi;
    hoanTatChon(facultyId, m.id, null, ten);
  };

  const chonMotCombo = (cb: CatCombo | null) => {
    const tenNganhChinh = chonNganh ? (nn === 'en' ? chonNganh.name : chonNganh.nameVi) : '';
    const tenCb = cb ? (nn === 'en' ? cb.name : cb.nameVi) : '';
    const tenDayDu = tenCb ? `${tenNganhChinh} · ${tenCb}` : tenNganhChinh;
    hoanTatChon(facultyId, majorId, cb ? cb.id : null, tenDayDu);
  };

  const quayLaiBuoc = () => {
    if (buocChon === 'combo') {
      if (preset) clearPreset();
      setBuocChon('major');
      return;
    }
    if (buocChon === 'major') {
      setBuocChon('faculty');
      return;
    }
    setBuocChon(null);
  };

  // Tránh nháy giao diện trước khi đọc localStorage / sessionStorage xong (trừ khi có preset từ URL).
  const sanSang = (ready && daDocSession) || Boolean(preset);

  // Trang máy chủ vẽ sẵn: phần lớn khách chưa trả lời lần nào ⇒ vẽ luôn câu hỏi để nội dung bên dưới không bị đẩy xuống sau đó.
  const tuHtml = useTuHtmlMayChu();
  const hienTrangThai1 = !buocChon && (sanSang ? needsOnboarding && !daAnPhien : tuHtml && !loading);
  const hienTrangThai2 = Boolean(buocChon);
  const hienTrangThai3 = sanSang && !buocChon && isStudent && Boolean(major);
  const hienTrangThai4 =
    sanSang && !buocChon && (profile.isStudent === false || (isStudent && !major));

  const coNoiDung = hienTrangThai1 || hienTrangThai2 || hienTrangThai3 || hienTrangThai4;

  const tongBuoc =
    chonKhoi && chonKhoi.majors.length > 0 && chonKhoi.majors.every((m) => m.combos.length === 0)
      ? 2
      : 3;
  const soBuocHienTai = buocChon === 'faculty' ? 1 : buocChon === 'major' ? 2 : 3;
  const tieuDeBuoc =
    buocChon === 'faculty'
      ? c.chonKhoiTieuDe
      : buocChon === 'major'
        ? c.chonNganhTieuDe
        : c.chonComboTieuDe;

  return (
    <div ref={khoiRef} className={coNoiDung ? 'mt-6 scroll-mt-24' : undefined}>
      <p className="sr-only" aria-live="polite">
        {thongBaoSr}
      </p>

      {/* Trạng thái 1: Chưa trả lời lần nào (và chưa ẩn trong phiên này) */}
      {hienTrangThai1 && (
        <section
          aria-labelledby="hoi-sinh-vien-fpt"
          className="relative rounded-ct-lg border border-ct-border bg-ct-surface p-4 sm:p-5"
        >
          <button
            type="button"
            onClick={dongKhoi}
            aria-label={c.anKhoiNganh}
            className="ct-anim ct-focus absolute right-2.5 top-2.5 inline-flex h-10 w-10 items-center justify-center rounded-ct-sm text-ct-text-3 transition-colors duration-[120ms] hover:bg-ct-surface-2 hover:text-ct-text sm:right-3 sm:top-3"
          >
            <X size={16} aria-hidden="true" />
          </button>

          <div className="pr-10">
            <h2
              id="hoi-sinh-vien-fpt"
              className="font-ct-heading text-ct-h4 font-semibold text-ct-text"
            >
              {c.hoiSinhVienTieuDe}
            </h2>
            <p className="mt-1 max-w-[68ch] text-ct-sm text-ct-text-2">{c.hoiSinhVienMoTa}</p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button variant="primary" size="md" onClick={() => moChon('faculty')}>
              {c.chonNganhCuaToi}
            </Button>
            <Button variant="ghost" size="md" onClick={chonKhongPhaiSinhVien}>
              {c.khongToiChiXem}
            </Button>
          </div>
        </section>
      )}

      {/* Trạng thái 2: Đang chọn khối -> ngành -> chuyên ngành hẹp ngay trong trang */}
      {hienTrangThai2 && (
        <section
          aria-labelledby="chon-nganh-buoc-tieu-de"
          className="relative rounded-ct-lg border border-ct-border bg-ct-surface p-4 sm:p-5"
        >
          <button
            type="button"
            onClick={dongKhoi}
            aria-label={c.anKhoiNganh}
            className="ct-anim ct-focus absolute right-2.5 top-2.5 inline-flex h-10 w-10 items-center justify-center rounded-ct-sm text-ct-text-3 transition-colors duration-[120ms] hover:bg-ct-surface-2 hover:text-ct-text sm:right-3 sm:top-3"
          >
            <X size={16} aria-hidden="true" />
          </button>

          <div className="pr-10">
            <p className="text-ct-xs tabular-nums text-ct-text-3">
              {c.buocChon(soBuocHienTai, tongBuoc)}
            </p>
            <h2
              id="chon-nganh-buoc-tieu-de"
              ref={tieuDeBuocRef}
              tabIndex={-1}
              className="ct-focus mt-1 rounded-ct-xs font-ct-heading text-ct-h4 font-semibold text-ct-text focus:outline-none"
            >
              {tieuDeBuoc}
            </h2>
          </div>

          {buocChon === 'faculty' && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {CATALOG.map((f) => {
                const { chinh, phu } = nhanSongNgu(f, nn);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => chonMotKhoi(f)}
                    className="ct-anim ct-focus flex min-h-[56px] flex-col justify-center rounded-ct-md border border-ct-border bg-ct-surface px-3 py-2.5 text-left transition-colors duration-[120ms] hover:border-ct-border-strong hover:bg-ct-surface-2"
                  >
                    <span className="text-ct-sm font-semibold text-ct-text">{chinh}</span>
                    {phu && <span className="mt-0.5 text-ct-xs text-ct-text-3">{phu}</span>}
                  </button>
                );
              })}
            </div>
          )}

          {buocChon === 'major' && chonKhoi && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {chonKhoi.majors.map((m) => {
                const { chinh, phu } = nhanSongNgu(m, nn);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => chonMotNganh(m)}
                    className="ct-anim ct-focus flex min-h-[56px] flex-col justify-center rounded-ct-md border border-ct-border bg-ct-surface px-3 py-2.5 text-left transition-colors duration-[120ms] hover:border-ct-border-strong hover:bg-ct-surface-2"
                  >
                    <span className="text-ct-sm font-semibold text-ct-text">{chinh}</span>
                    {phu && <span className="mt-0.5 text-ct-xs text-ct-text-3">{phu}</span>}
                  </button>
                );
              })}
            </div>
          )}

          {buocChon === 'combo' && chonNganh && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {chonNganh.combos.map((cb) => {
                const { chinh, phu } = nhanSongNgu(cb, nn);
                const soMon = leafCourseCodes(facultyId, majorId, cb.id).length;
                return (
                  <button
                    key={cb.id}
                    type="button"
                    onClick={() => chonMotCombo(cb)}
                    className="ct-anim ct-focus flex min-h-[56px] flex-col justify-center rounded-ct-md border border-ct-border bg-ct-surface px-3 py-2.5 text-left transition-colors duration-[120ms] hover:border-ct-border-strong hover:bg-ct-surface-2"
                  >
                    <span className="text-ct-sm font-semibold text-ct-text">{chinh}</span>
                    {phu && <span className="mt-0.5 text-ct-xs text-ct-text-3">{phu}</span>}
                    <span className="mt-1 text-ct-xs tabular-nums text-ct-text-3">
                      {c.soMonCombo(soMon)}
                    </span>
                  </button>
                );
              })}

              {facultyId === 'it' && (
                <button
                  type="button"
                  onClick={() => chonMotCombo(null)}
                  className="ct-anim ct-focus flex min-h-[56px] flex-col justify-center rounded-ct-md border border-dashed border-ct-border bg-ct-surface px-3 py-2.5 text-left transition-colors duration-[120ms] hover:border-ct-border-strong hover:bg-ct-surface-2"
                >
                  <span className="text-ct-sm font-semibold text-ct-text">{c.chuaChonDeSau}</span>
                  <span className="mt-0.5 text-ct-xs text-ct-text-3">{c.chuaChonDeSauMoTa}</span>
                </button>
              )}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="max-lg:h-10"
              leftIcon={<ArrowLeft size={16} />}
              onClick={quayLaiBuoc}
            >
              {c.quayLai}
            </Button>

            {buocChon === 'combo' && (
              <Link
                href={`/academy/tu-van-nganh?faculty=${encodeURIComponent(facultyId ?? '')}&major=${encodeURIComponent(majorId ?? '')}`}
                className="ct-focus inline-flex min-h-10 items-center rounded-ct-xs text-ct-sm font-medium text-ct-accent-text underline-offset-4 hover:underline"
              >
                {c.hoiPhongTuVan}
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Trạng thái 3: Đã có ngành — một dòng gọn có viền trên/dưới */}
      {hienTrangThai3 && major && (
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-ct-border py-3">
            <span className="text-ct-caption uppercase tracking-[0.06em] text-ct-text-3">
              {c.nganhCuaBan}
            </span>

            <span className="text-ct-sm font-semibold text-ct-text">
              {combo
                ? `${nn === 'en' ? major.name : major.nameVi} · ${nn === 'en' ? combo.name : combo.nameVi}`
                : nn === 'en'
                  ? major.name
                  : major.nameVi}
            </span>

            {(() => {
              const dongMeta = [
                leafActive && !loading
                  ? xemTatCa
                    ? c.dangXemTatCaMon(totalCourses)
                    : c.dangHienMonNganh(shownTotal)
                  : '',
                major.curriculumCode
                  ? c.khungChuongTrinh(major.curriculumCode, major.credits)
                  : '',
              ].filter(Boolean);
              return dongMeta.length > 0 ? (
                <span className="text-ct-xs tabular-nums text-ct-text-3">
                  {dongMeta.join(' · ')}
                </span>
              ) : null;
            })()}

            <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
              <Button
                variant="secondary"
                size="sm"
                className="max-lg:h-10"
                href={`/academy/so-do-mon-hoc?faculty=${encodeURIComponent(profile.faculty ?? '')}&major=${encodeURIComponent(profile.major ?? '')}&combo=${encodeURIComponent(profile.combo ?? '')}`}
              >
                {c.soDoMonHoc}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="max-lg:h-10"
                onClick={() => moChon('faculty')}
              >
                {c.doiNganh}
              </Button>
              {leafActive && (
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'max-lg:h-10',
                    xemTatCa && 'bg-ct-accent-soft text-ct-accent-text hover:bg-ct-accent-soft',
                  )}
                  aria-pressed={xemTatCa}
                  onClick={() => onDoiXemTatCa(!xemTatCa)}
                >
                  {xemTatCa ? c.chiMonCuaToi : c.xemMoiMon}
                </Button>
              )}
            </div>
          </div>

          {!loading && leafActive && !xemTatCa && shownTotal === 0 && (
            <p className="mt-3 rounded-ct-md border border-dashed border-ct-border bg-ct-surface px-4 py-3 text-ct-sm text-ct-text-2">
              {c.chuaCoMonNganh(
                combo
                  ? nn === 'en'
                    ? combo.name
                    : combo.nameVi
                  : nn === 'en'
                    ? major.name
                    : major.nameVi,
              )}
            </p>
          )}
        </div>
      )}

      {/* Trạng thái 4: Đã trả lời không phải sinh viên FPT */}
      {hienTrangThai4 && (
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-ct-sm text-ct-text-2">
          <span>{c.sinhVienFptHoi}</span>
          <button
            type="button"
            onClick={() => moChon('faculty')}
            className="ct-focus inline-flex items-center rounded-ct-xs font-semibold text-ct-accent-text underline-offset-4 hover:underline max-lg:min-h-10 max-lg:-my-2.5"
          >
            {c.chonNganhLink}
          </button>
          <span>{c.deChiHienMon}</span>
        </p>
      )}
    </div>
  );
}
