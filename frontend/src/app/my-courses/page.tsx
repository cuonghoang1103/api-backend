'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useAuthStore } from '@/store/authStore';
import { motion } from 'framer-motion';
import { BookOpen, Loader2, Search } from 'lucide-react';
import { coursesApi } from '@/lib/api';
import MyCourseCard from '@/components/academy/MyCourseCard';
import type { Enrollment } from '@/types';
import { useTranslation } from '@/context/LocaleContext';
import { pickLang } from '@/lib/utils';
import { useTieuDeTab } from '@/hooks/useTieuDeTab';
import { xepGanNhat } from '@/lib/hocNhanh';

const CHU = {
  en: {
    tieuDe: 'My learning', mo: 'Track your enrolled courses and continue learning', tong: 'Total courses', dang: 'In progress', xong: 'Completed', tatCa: 'All',
    tim: 'Search my courses…', dangTai: 'Loading', loi: 'Could not load your courses. Please try again.', thuLai: 'Try again', trong: 'No courses found',
    trongLoc: 'No courses match this filter', trongTim: 'No courses match your search', chuaGhi: 'You haven’t enrolled in any courses yet', xemKhoa: 'Browse courses',
  },
  vi: {
    tieuDe: 'Khoá học của tôi', mo: 'Theo dõi các khoá đã ghi danh và học tiếp', tong: 'Tổng số khoá', dang: 'Đang học', xong: 'Đã xong', tatCa: 'Tất cả',
    tim: 'Tìm trong khoá của tôi…', dangTai: 'Đang tải', loi: 'Chưa tải được danh sách khoá. Bạn thử lại nhé.', thuLai: 'Thử lại', trong: 'Chưa có khoá nào ở đây',
    trongLoc: 'Không có khoá nào khớp bộ lọc này', trongTim: 'Không có khoá nào khớp từ bạn tìm', chuaGhi: 'Bạn chưa ghi danh khoá nào', xemKhoa: 'Xem các khoá học',
  },
};

export default function MyCoursesPage() {
  useTieuDeTab('Khoá học của tôi', 'My courses');
  const { data: session, status } = useSession();
  const { isAuthenticated: isBackendAuth, isLoading: isBackendLoading } = useAuthStore();
  const router = useRouter();
  const { locale } = useTranslation();
  const t = CHU[locale];
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  /** Tải hỏng ≠ chưa ghi danh khoá nào: không được in số 0 hay "You haven't enrolled". */
  const [loiTai, setLoiTai] = useState(false);
  const [filter, setFilter] = useState<'all' | 'in_progress' | 'completed'>('all');
  const [search, setSearch] = useState('');
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Safety timer: if the auth store never reports isHydrated
  // (e.g. Zustand persist fails to load from storage on a
  // browser with localStorage disabled), don't let the page
  // sit at the spinner forever. After 1.5s we force unblock
  // the load so the user at least sees the empty state or
  // gets bounced to /login.
  const [hydrationTimeout, setHydrationTimeout] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setHydrationTimeout(true), 1500);
    return () => clearTimeout(t);
  }, []);

  const isHydrating = isBackendLoading || status === 'loading';
  // Wait for the auth store to rehydrate before deciding the
  // user state. isHydrated is flipped to true inside
  // authStore.onRehydrateStorage once the persisted state has
  // been read from localStorage. isLoading is a separate
  // transient flag that only flips false on setAuth / logout
  // / setLoading(false) — on a hard refresh the store starts
  // at isLoading=true and the rehydrate hook does NOT clear
  // it, so gating on isLoading would spin forever for any
  // user who already has a persisted auth-storage entry.
  // isHydrated is the correct signal. hydrationTimeout is a
  // defensive backstop so the page unblocks even if the
  // rehydrate hook itself fails to fire (e.g. localStorage
  // unavailable in the browser).
  const isStoreHydrated = useAuthStore((s) => s.isHydrated);
  const isLoading = isHydrating && !isStoreHydrated && !hydrationTimeout;
  // Authenticated if either backend auth OR social login session exists
  const isAuthenticated = mounted && (isBackendAuth || status === 'authenticated');

  useEffect(() => {
    if (!mounted || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login?callbackUrl=%2Fmy-courses');
    }
  }, [mounted, isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!mounted || isLoading || !isAuthenticated) return;
    loadEnrollments();
  }, [mounted, isLoading, isAuthenticated]);

  const loadEnrollments = async () => {
    setLoading(true);
    setLoiTai(false);
    try {
      const res = await coursesApi.getAllMyCourses();
      setEnrollments(xepGanNhat<Enrollment>(res.data.data || [])); // KH-10: khoá vừa học đứng đầu
    } catch {
      setLoiTai(true); // giữ danh sách đang có: lỗi tạm không được xoá khoá khỏi màn hình
    } finally {
      setLoading(false);
    }
  };

  const filtered = enrollments.filter(e => {
    if (filter === 'in_progress') return e.progressPercent > 0 && e.progressPercent < 100;
    if (filter === 'completed') return e.progressPercent === 100;
    return true;
  }).filter(e =>
    !search || pickLang(e.courseTitle, locale).toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: enrollments.length,
    inProgress: enrollments.filter(e => e.progressPercent > 0 && e.progressPercent < 100).length,
    completed: enrollments.filter(e => e.progressPercent === 100).length,
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pt-20">
      {/* Hero */}
      <section className="relative py-12 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-neon-indigo/15 rounded-full blur-[150px]" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-neon-violet/15 rounded-full blur-[150px]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-text-primary mb-2">
              {t.tieuDe}
            </h1>
            <p className="text-text-secondary">{t.mo}</p>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 mb-8 sm:grid-cols-3">
          {[
            { label: t.tong, value: stats.total, color: 'text-tone-violet' },
            { label: t.dang, value: stats.inProgress, color: 'text-tone-yellow' },
            { label: t.xong, value: stats.completed, color: 'text-tone-green' },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-4 text-center"
            >
              {loading && enrollments.length === 0 ? (
                <span className="ct-skel mx-auto block h-8 w-12 rounded-lg" aria-label={t.dangTai} />
              ) : (
                <p className={`text-2xl font-heading font-bold ${stat.color}`}>{loiTai && enrollments.length === 0 ? '—' : stat.value}</p>
              )}
              <p className="text-xs text-text-muted mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.tim}
              aria-label={t.tim}
              className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neon-violet/50"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'in_progress', 'completed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                  filter === f
                    ? 'bg-neon-violet/20 border-neon-violet text-tone-violet'
                    : 'bg-[var(--bg-card)] border-[var(--border-color)] text-text-secondary hover:border-neon-violet/30'
                }`}
              >
                {f === 'all' ? t.tatCa : f === 'in_progress' ? t.dang : t.xong}
              </button>
            ))}
          </div>
        </div>

        {loiTai && enrollments.length > 0 && !loading && (
          <p className="mb-6 text-sm text-text-secondary" role="alert">
            {t.loi}{' '}
            <button type="button" onClick={loadEnrollments} className="font-semibold text-tone-violet underline underline-offset-2">{t.thuLai}</button>
          </p>
        )}
        {/* Course grid */}
        {loading && enrollments.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-tone-violet" />
          </div>
        ) : loiTai && enrollments.length === 0 ? (
          <div className="text-center py-20" role="alert">
            <p className="text-text-secondary mb-6">{t.loi}</p>
            <button type="button" onClick={loadEnrollments} className="px-6 py-3 rounded-xl border border-[var(--border-color)] text-text-primary font-medium hover:border-neon-violet/50">
              {t.thuLai}
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-text-muted/30 mx-auto mb-4" />
            <h3 className="text-xl font-heading font-bold text-text-primary mb-2">{t.trong}</h3>
            <p className="text-text-muted mb-6">{
              filter !== 'all'
                ? t.trongLoc
                : search
                ? t.trongTim
                : t.chuaGhi
            }</p>
            <Link
              href="/academy"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-neon-indigo to-neon-violet text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
            >
              {t.xemKhoa}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((enrollment) => (
              <MyCourseCard key={enrollment.id} enrollment={enrollment} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
