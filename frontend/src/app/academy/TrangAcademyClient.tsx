'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { Course, Semester } from '@/types';
import { BookOpen, ChevronDown, ChevronRight, GraduationCap, Layers3, PlayCircle, RefreshCw, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import AcademyBackground from '@/components/academy/AcademyBackground';
import AcademyOnboarding from '@/components/academy/AcademyOnboarding';
import { SafeImage } from '@/components/ui/SafeImage';
import { BiaDuPhong } from '@/components/ui/BiaDuPhong';
import HuyHieuDu100 from '@/components/ui/HuyHieuDu100';
import { useSemesters, useCoursesBySemesters } from '@/hooks/useAcademyQueries';
import { useAcademyProfile } from '@/hooks/useAcademyProfile';
import { useTuHtmlMayChu } from '@/hooks/useDangHydrate';
import { getFaculty, getCatMajor, getCatCombo } from '@/data/academyCatalog';
import { daChonNganhHep, locMonMotKy, maCuaKhung, xepTheoKhung, type MonHien, type NhomKy } from '@/components/academy/locTheoNganh';
import { useTranslation } from '@/context/LocaleContext';
import { cn, pickLang } from '@/lib/utils';
import { useUiV2 } from '@/lib/useUiV2';
import TrangAcademyV2 from '@/components/academy/v2/TrangAcademyV2';

export default function TrangAcademyClient() {
  const uiV2 = useUiV2();
  const { locale } = useTranslation();
  const { data: semesters = [], isLoading: loadingSemesters, error: semestersError } = useSemesters();
  const coursesQueries = useCoursesBySemesters(semesters);

  // Build the courses-by-semester map once all parallel queries finish.
  const coursesBySemester = useMemo<Record<number, Course[]>>(() => {
    const map: Record<number, Course[]> = {};
    semesters.forEach((semester, idx) => {
      map[semester.id] = coursesQueries[idx]?.data ?? [];
    });
    return map;
  }, [semesters, coursesQueries]);

  const loading = loadingSemesters || coursesQueries.some((q) => q.isLoading && !q.data);

  const [expanded, setExpanded] = useState<number[]>([]);
  /* ⚠️ Việc tự mở hai kỳ đầu đã chuyển xuống DƯỚI `nhomKy` — nhóm kỳ giờ có thể
     dựng từ khung ngành nên id khác id của bảng `semesters`, và `nhomKy` khai
     bằng `const` nên tham chiếu nó ở trên đây sẽ vỡ vì TDZ. */

  useEffect(() => {
    if (semestersError) toast.error('Không tải được Academy FPT');
  }, [semestersError]);

  const totalCourses = useMemo(
    () => Object.values(coursesBySemester).reduce((sum, courses) => sum + courses.length, 0),
    [coursesBySemester]
  );

  // Flat list of every academy course (dedup across semesters) for search.
  const allCourses = useMemo(() => {
    const seen = new Set<number>();
    const out: Course[] = [];
    semesters.forEach((s) => (coursesBySemester[s.id] || []).forEach((c) => {
      if (!seen.has(c.id)) { seen.add(c.id); out.push(c); }
    }));
    return out;
  }, [semesters, coursesBySemester]);

  // Search by course code (also matches title). An exact code match is
  // ranked first, so typing "CEA" lists CEA203/CEA102… while "CEA203"
  // surfaces exactly that course at the top.
  const [query, setQuery] = useState('');
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allCourses
      .filter((c) => (c.courseCode || '').toLowerCase().includes(q) || c.title.toLowerCase().includes(q))
      .sort((a, b) => {
        const ac = (a.courseCode || '').toLowerCase();
        const bc = (b.courseCode || '').toLowerCase();
        const aExact = ac === q ? 0 : 1;
        const bExact = bc === q ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        return ac.localeCompare(bc);
      })
      .slice(0, 12);
  }, [query, allCourses]);

  // ── Personalisation (ngành / combo FPTU) ────────────────────────────────
  // The robot asks once; after that the answer only REORDERS this page — the
  // full 9-semester accordion below stays exactly as it was, so nothing a
  // student might need is ever hidden by their own answer.
  const { profile, needsOnboarding, ready } = useAcademyProfile();
  const tuHtml = useTuHtmlMayChu();
  /** Dismissing the robot without answering must not re-open it on every
   *  render — `needsOnboarding` stays true until an answer is saved. */
  const [onboardingDismissed, setOnboardingDismissed] = useState(false);
  /** "Đổi ngành" re-opens the dialog straight at the major step. */
  const [reopenAtMajor, setReopenAtMajor] = useState(false);
  /** Quay về từ Phòng tư vấn (?tuvan=faculty.major) → mở thẳng bước chọn ngành hẹp. */
  const [preset, setPreset] = useState<{ faculty: string; major: string } | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = new URLSearchParams(window.location.search).get('tuvan');
    if (p && p.includes('.')) {
      const [f, m] = p.split('.');
      if (f && m) setPreset({ faculty: f, major: m });
    }
  }, []);
  const onboardingOpen = !!preset || reopenAtMajor || (needsOnboarding && !onboardingDismissed);

  const faculty = getFaculty(profile.faculty);
  const major = getCatMajor(profile.faculty, profile.major);
  const combo = getCatCombo(profile.faculty, profile.major, profile.combo);
  /** `isStudent === false` = "không phải sinh viên FPTU": no filtering — the page
   *  behaves exactly as it did before onboarding existed. */
  const isStudent = profile.isStudent === true;

  // Đã chọn tới NGÀNH HẸP → LỌC: trang chỉ hiện đúng môn của ngành đó (yêu cầu
  // của người dùng — không đổ hết môn ra cho ngợp). IT chưa chọn combo vẫn lọc
  // theo khung ngành nền; khối khác mỗi chuyên ngành là một khung riêng nên cần combo.
  /* ⚠️ PHẦN LỌC ĐÃ CHUYỂN SANG `components/academy/locTheoNganh.ts` — app
     desktop dùng chung đúng mã đó. Nó KHÔNG phải mã tầm thường mà là kiến thức
     về chương trình đào tạo (mã cũ ↔ mã mới, project theo combo), và nó đổi
     theo từng khoá; hai bản sao sẽ lệch nhau ở lần cập nhật kế tiếp, mà lệch
     kiểu đó hỏng CÂM — trang vẫn chạy, chỉ thiếu môn. */
  const leafActive = daChonNganhHep(profile, !!major, !!combo);
  const leafCodes = useMemo(
    () => maCuaKhung(profile, leafActive),
    [leafActive, profile],
  );
  const semCourses = (semId: number): MonHien[] =>
    locMonMotKy(coursesBySemester[semId] || [], leafCodes, profile);

  /* Đã chọn ngành hẹp → xếp theo KỲ TRONG KHUNG NGÀNH, không theo ô `semester`
     của bản ghi môn. Lý do và số đo ở `locTheoNganh.ts > xepTheoKhung`: một môn
     chỉ giữ được một kỳ, mà mỗi ngành xếp một kiểu, nên xếp theo bản ghi thì
     luôn có ngành thấy sai (riêng khung SE đã lệch 9 môn). Chưa chọn ngành thì
     giữ nguyên danh sách kỳ của DB như trước. */
  const nhomKy: NhomKy[] = useMemo(
    () => xepTheoKhung(allCourses, profile, leafActive)
      ?? semesters.map((s) => ({ id: s.id, name: s.name, code: s.code, description: s.description, mon: semCourses(s.id) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allCourses, profile, leafActive, semesters, coursesBySemester, leafCodes],
  );
  // Khoá CŨ (mã cũ của cùng một môn — CSI104/ICS101 cạnh CSI106…) mặc định ẨN ở mọi ngành; nút bật/tắt cạnh ô
  // tìm kiếm, nhớ lựa chọn trong localStorage. Ô tìm kiếm dùng `allCourses` nên VẪN ra khoá cũ dù đang ẩn
  // (người dùng 09/11/2026: "khi ẩn hay không ẩn, search vẫn hiện").
  const [hienKhoaCu, setHienKhoaCu] = useState(false);
  useEffect(() => {
    try { setHienKhoaCu(localStorage.getItem('academy.hienKhoaCu') === '1'); } catch { /* chế độ riêng tư */ }
  }, []);
  const doiHienKhoaCu = () => setHienKhoaCu((v) => {
    try { localStorage.setItem('academy.hienKhoaCu', v ? '0' : '1'); } catch { /* bỏ qua */ }
    return !v;
  });
  const soKhoaCu = useMemo(() => nhomKy.reduce((a, n) => a + n.mon.filter((m) => m.isOld).length, 0), [nhomKy]);
  const nhomKyHien: NhomKy[] = useMemo(
    () => (hienKhoaCu ? nhomKy : nhomKy.map((n) => ({ ...n, mon: n.mon.filter((m) => !m.isOld) }))),
    [nhomKy, hienKhoaCu],
  );
  const shownTotal = useMemo(
    () => (leafActive ? nhomKyHien.reduce((a, n) => a + n.mon.length, 0) : totalCourses),
    [leafActive, nhomKyHien, totalCourses],
  );

  useEffect(() => {
    // Tự mở hai nhóm kỳ đầu tiên khi có dữ liệu.
    if (nhomKy.length > 0 && expanded.length === 0) {
      setExpanded(nhomKy.slice(0, 2).map((n) => n.id));
    }
  }, [nhomKy, expanded.length]);

  const toggleSemester = (semesterId: number) => {
    setExpanded((prev) => prev.includes(semesterId)
      ? prev.filter((item) => item !== semesterId)
      : [...prev, semesterId]);
  };

  const clearPreset = () => {
    setPreset(null);
    if (typeof window !== 'undefined') window.history.replaceState(window.history.state, '', '/academy');
  };

  const academyV2 = {
    locale,
    semesters,
    coursesBySemester,
    loading,
    error: semestersError,
    allCourses,
    nhomKy,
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
  };

  // data-ac-cho: xem page.tsx — chỉ có tác dụng với khách quay lại, trong lúc trang máy chủ vẽ sẵn chưa chạy.
  if (uiV2) return <div data-ac-cho={tuHtml && !ready ? '' : undefined}><TrangAcademyV2 {...academyV2} /></div>;

  return (
    <div className="min-h-screen pt-24 pb-16" style={{ background: 'var(--bg-primary)' }}>
      <AcademyBackground />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <section className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-8 overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,0.18),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(34,211,238,0.16),transparent_30%)]" />
          <div className="relative z-10 grid gap-6 lg:grid-cols-[1.4fr_0.8fr] items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-neon-violet/30 bg-neon-violet/10 text-tone-violet text-sm mb-5">
                <GraduationCap className="w-4 h-4" /> FPT University Academy
              </div>
              <h1 className="text-4xl md:text-5xl font-heading font-bold text-text-primary leading-tight">
                Lộ trình học theo <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-indigo to-neon-violet">9 kỳ FPT</span>
              </h1>
              <p className="text-text-secondary text-lg mt-4 max-w-3xl">
                Học theo đúng cấu trúc môn học, chương, bài giảng, ghi chú và bài tập. Chọn kỳ học để khám phá từng môn và vào ngay bài học cần xem.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-glass)] p-5">
                <p className="text-text-muted text-sm">Kỳ học</p>
                <p className="text-3xl font-bold text-text-primary mt-2">{semesters.length}</p>
              </div>
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-glass)] p-5">
                <p className="text-text-muted text-sm">{leafActive ? 'Môn ngành bạn' : 'Môn học'}</p>
                <p className="text-3xl font-bold text-text-primary mt-2">{shownTotal}</p>
              </div>
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-glass)] p-5 col-span-2">
                <p className="text-text-muted text-sm">Truy cập nhanh</p>
                <p className="text-text-primary mt-2">Mở từng kỳ để xem danh sách môn học và vào ngay màn hình học tập.</p>
              </div>
            </div>
          </div>

          {/* "Ngành của bạn" — only for a visitor who said they ARE an FPTU
              student AND picked a major. Someone who answered "không phải sinh
              viên" sees nothing here at all. */}
          {isStudent && major && (
            <div className="relative z-10 mt-6 rounded-2xl border border-neon-violet/30 bg-[var(--bg-glass)] p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <span aria-hidden className="text-3xl leading-none">{combo?.icon ?? major.icon}</span>
                <div className="min-w-0 flex-1 basis-40">
                  <p className="text-xs uppercase tracking-wide text-text-muted">
                    Ngành của bạn{faculty ? ` · ${faculty.nameVi}` : ''}
                  </p>
                  <p className="text-lg font-semibold text-text-primary break-words">
                    {combo ? combo.nameVi : major.nameVi}
                  </p>
                  <p className="text-xs text-text-muted break-words">
                    {combo ? `${major.nameVi} · ${combo.name}` : major.name}
                  </p>
                </div>
                {leafActive && (
                  <span className="inline-flex items-center gap-1.5 max-w-full px-3 py-1.5 rounded-full border border-neon-cyan/30 bg-neon-cyan/10 text-tone-cyan text-sm">
                    <span className="truncate">Đang lọc {shownTotal} môn của ngành</span>
                  </span>
                )}
                <Link
                  href={`/academy/so-do-mon-hoc?faculty=${profile.faculty ?? ''}&major=${profile.major ?? ''}&combo=${profile.combo ?? ''}`}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-neon-cyan/40 bg-neon-cyan/10 text-tone-cyan hover:border-neon-cyan/70 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan"
                >
                  🗺️ Sơ đồ môn học
                </Link>
                <button
                  type="button"
                  onClick={() => setReopenAtMajor(true)}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-text-primary hover:border-neon-violet/50 hover:text-tone-violet transition focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-violet"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden /> Đổi ngành
                </button>
              </div>
              {major.comboNote && (
                <p className="mt-3 text-sm text-text-secondary">{major.comboNote}</p>
              )}
              {major.curriculumCode && (
                <p className="mt-2 text-xs text-text-muted">
                  Khung {major.curriculumCode}{major.credits ? ` · ${major.credits} tín chỉ` : ''} · nguồn: FLM (View Curriculum{major.curriculumId ? `, curid ${major.curriculumId}` : ''}).
                </p>
              )}
            </div>
          )}
        </section>

        {/* Course-code search — kept OUTSIDE the hero card because the hero
            uses overflow-hidden (for its rounded radial background), which
            would clip this dropdown. A dropdown/popover must never live
            inside an overflow-hidden/clip ancestor. */}
        <div className="relative z-20 max-w-2xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses by code (e.g. CEA203, PRO192)…"
            className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neon-violet/50 transition-colors"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
              aria-label="Xoá tìm kiếm"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {query.trim() && (
            <div className="absolute left-0 right-0 z-30 mt-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-2xl shadow-black/40 overflow-hidden max-h-[420px] overflow-y-auto">
              {searchResults.length === 0 ? (
                <div className="px-4 py-6 text-center text-text-muted text-sm">Không tìm thấy môn học khớp “{query.trim()}”.</div>
              ) : (
                searchResults.map((course) => (
                  <Link
                    key={course.id}
                    href={`/courses/${course.slug}`}
                    onClick={() => setQuery('')}
                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-neon-violet/10 transition border-b border-[var(--border-color)] last:border-b-0"
                  >
                    <div className="w-16 h-10 rounded-lg overflow-hidden bg-[var(--bg-primary)] shrink-0 flex items-center justify-center">
                      {course.thumbnailUrl ? (
                        <SafeImage src={course.thumbnailUrl} alt={pickLang(course.title, locale)} label={pickLang(course.title, locale)} className="w-full h-full object-cover" />
                      ) : (
                        <PlayCircle className="w-5 h-5 text-text-secondary" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-tone-violet truncate">{course.courseCode || 'COURSE'}</p>
                      <p className="text-sm text-text-secondary truncate">{pickLang(course.title, locale)}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-text-muted shrink-0" />
                  </Link>
                ))
              )}
            </div>
          )}
        </div>

        {soKhoaCu > 0 && (
          <div className="flex flex-wrap items-center gap-3 -mt-2">
            <button
              type="button"
              onClick={doiHienKhoaCu}
              aria-pressed={hienKhoaCu}
              className={cn(
                'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-medium transition',
                hienKhoaCu
                  ? 'bg-amber-500/15 border-amber-500/40 text-tone-amber hover:bg-amber-500/20'
                  : 'bg-[var(--bg-card)] border-[var(--border-color)] text-text-secondary hover:text-text-primary hover:border-amber-500/40',
              )}
            >
              <span className={cn('relative inline-flex h-4 w-7 rounded-full transition', hienKhoaCu ? 'bg-amber-500' : 'bg-[var(--border-color)]')}>
                <span className={cn('absolute top-0.5 h-3 w-3 rounded-full bg-white transition', hienKhoaCu ? 'left-3.5' : 'left-0.5')} />
              </span>
              {locale === 'en'
                ? (hienKhoaCu ? `Hide old courses (${soKhoaCu})` : `Show old courses (${soKhoaCu})`)
                : (hienKhoaCu ? `Ẩn khoá cũ (${soKhoaCu})` : `Hiện khoá cũ (${soKhoaCu})`)}
            </button>
            <span className="text-xs text-text-muted">
              {locale === 'en'
                ? 'Old course codes of the same subject are hidden by default — search still finds them.'
                : 'Mã môn khoá cũ của cùng một môn được ẩn mặc định — ô tìm kiếm vẫn tìm ra.'}
            </span>
          </div>
        )}

        {/* Khi đã chọn tới ngành hẹp, lưới môn bên dưới đã được LỌC đúng ngành —
            không còn "section ordering" riêng nữa (trước đây hiện thêm ở trên
            rồi vẫn đổ hết môn ở dưới, gây rối). */}
        {leafActive && shownTotal === 0 && (
          <div className="rounded-2xl border border-dashed border-[var(--border-color)] px-4 py-6 text-center text-text-secondary">
            Ngành hẹp <span className="text-text-primary font-semibold">{combo?.nameVi ?? major?.nameVi}</span> chưa có môn nào được dựng trong Academy. Bấm “Đổi ngành” để chọn ngành khác.
          </div>
        )}

        <section className="grid gap-6 lg:grid-cols-[320px_1fr]">
          {/* A sticky column MUST cap its own height and scroll internally.
              With 9 semesters (2 auto-expanded) this aside is ~1450px tall
              while a laptop viewport is ~900px: once `position: sticky` pins
              it at top-24 the bottom ~640px sits below the fold forever —
              the page keeps scrolling but the navigator sits frozen, so the
              lower semesters are unreachable. max-height + overflow-y makes
              the sidebar scroll on its own; `overscroll-contain` stops that
              scroll from chaining into the page when it hits the end. */}
          <aside className="thin-scroll rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 h-fit lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto overscroll-contain">
            <div className="flex items-center gap-3 mb-4">
              <Layers3 className="w-5 h-5 text-tone-violet" />
              <h2 className="text-lg font-semibold text-text-primary">Semester navigator</h2>
            </div>
            <div className="space-y-2">
              {nhomKyHien.map((semester) => {
                const isOpen = expanded.includes(semester.id);
                const courses = semester.mon;
                if (leafActive && courses.length === 0) return null;
                return (
                  <div key={semester.id} className="rounded-2xl border border-[var(--border-color)] overflow-hidden bg-[var(--bg-glass)]">
                    <button
                      onClick={() => toggleSemester(semester.id)}
                      className="w-full px-4 py-3 flex items-center justify-between hover:bg-[var(--bg-surface-hover)] transition text-left"
                    >
                      <div>
                        <p className="font-semibold text-text-primary">{semester.name}</p>
                        <p className="text-xs text-text-muted">{courses.length} môn học</p>
                      </div>
                      {isOpen ? <ChevronDown className="w-4 h-4 text-text-muted" /> : <ChevronRight className="w-4 h-4 text-text-muted" />}
                    </button>
                    {isOpen && (
                      <div className="border-t border-[var(--border-color)] divide-y divide-darkborder/60">
                        {courses.map(({ course, isOld, isProject }) => (
                          <Link key={course.id} href={`/courses/${course.slug}`} className="block px-4 py-3 hover:bg-neon-violet/10 transition">
                            <p className="text-sm font-medium text-text-primary flex items-center gap-1.5">
                              {course.courseCode || 'COURSE'}
                              {isOld && <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-tone-amber text-[10px] font-semibold border border-amber-500/30">OLD</span>}
                              {isProject && <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-tone-emerald text-[10px] font-semibold border border-emerald-500/30">🚀 PROJECT</span>}
                            </p>
                            <p className="text-sm text-text-secondary line-clamp-2">{pickLang(course.title, locale)}</p>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>

          <div className="space-y-6">
            {nhomKyHien.map((semester) => {
              const courses = semester.mon;
              if (leafActive && courses.length === 0) return null;
              return (
                <section key={semester.id} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div>
                      <h3 className="text-2xl font-heading font-bold text-text-primary">{semester.name}</h3>
                      <p className="text-text-muted">{semester.description || 'Danh sách môn học theo kỳ'}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full border border-neon-violet/30 bg-neon-violet/10 text-tone-violet text-sm">
                      {courses.length} môn
                    </span>
                  </div>

                  {courses.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[var(--border-color)] p-8 text-center text-text-muted">
                      Chưa có môn học cho kỳ này.
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {courses.map(({ course, isOld, isProject }) => (
                        <Link
                          key={course.id}
                          href={`/courses/${course.slug}`}
                          className={cn('group rounded-2xl border bg-[var(--bg-glass)] hover:border-neon-violet/40 transition overflow-hidden', isProject ? 'border-emerald-500/40' : isOld ? 'border-amber-500/40' : 'border-[var(--border-color)]')}
                        >
                          <div className="aspect-video bg-gradient-to-br from-neon-indigo/20 via-neon-violet/10 to-transparent flex items-center justify-center overflow-hidden relative">
                            {/* Thiếu/hỏng ảnh ⇒ bìa dựng bằng CSS mang mã + tên (ANHWEB2012). */}
                            <SafeImage
                              src={course.thumbnailUrl || undefined}
                              alt={pickLang(course.title, locale)}
                              className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                              fallback={
                                <BiaDuPhong
                                  ten={pickLang(course.title, locale).split(/[:—(]/)[0]!.trim()}
                                  nhan={course.courseCode}
                                  className="absolute inset-0 h-full w-full"
                                />
                              }
                            />
                            <HuyHieuDu100 slug={course.slug} className="absolute top-2 right-2 z-10" />
                            {isProject && (
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-emerald-500/90 text-black text-[11px] font-bold shadow" title="Dự án gợi ý cho kỳ thực tập — không phải môn trong giáo trình">
                                🚀 PROJECT
                              </span>
                            )}
                            {isOld && !isProject && (
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-500/90 text-black text-[11px] font-bold shadow" title="Mã môn khoá cũ — vẫn còn bài học">
                                OLD · khoá cũ
                              </span>
                            )}
                          </div>
                          <div className="p-4 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className={cn('px-2.5 py-1 rounded-full text-xs font-semibold', isProject ? 'bg-emerald-500/15 text-tone-emerald' : isOld ? 'bg-amber-500/15 text-tone-amber' : 'bg-neon-violet/10 text-tone-violet')}>
                                {course.courseCode || semester.code}
                              </span>
                              <span className="text-xs text-text-muted">{course.totalLessons || 0} lessons</span>
                            </div>
                            <h4 className="text-lg font-semibold text-text-primary line-clamp-2">{pickLang(course.title, locale)}</h4>
                            <p className="text-sm text-text-secondary line-clamp-3">{pickLang(course.shortDescription || course.description, locale) || 'Khóa học theo cấu trúc chương và bài giảng.'}</p>
                            <div className="flex items-center justify-between text-sm text-text-muted pt-1">
                              <span className="flex items-center gap-1"><BookOpen className="w-4 h-4" /> {course.totalLessons || 0} bài</span>
                              <span className="text-tone-violet group-hover:text-tone-indigo">Vào học</span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </section>
      </div>

      {onboardingOpen && (
        <AcademyOnboarding
          open
          initialStep={reopenAtMajor ? 'faculty' : 'ask'}
          presetFaculty={preset?.faculty ?? null}
          presetMajor={preset?.major ?? null}
          onClose={() => {
            setReopenAtMajor(false);
            setOnboardingDismissed(true);
            if (preset) { setPreset(null); if (typeof window !== 'undefined') window.history.replaceState(null, '', '/academy'); }
          }}
        />
      )}
    </div>
  );
}
