'use client';

/**
 * Once-per-day reminder toast when the user has language-notebook cards due for
 * review. Mounted globally in the root layout; no-op for guests. Keyed on the
 * calendar day via sessionStorage so it fires at most once per day per session.
 */
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { notebookApi } from '@/lib/language-api';
import { useTranslation } from '@/context/LocaleContext';

export default function LangReviewReminder() {
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const shownRef = useRef(false);
  const { locale } = useTranslation();
  const vi = useRef(false);
  vi.current = locale === 'vi'; // đọc lúc hiện, không chạy lại lời gọi khi đổi ngôn ngữ

  useEffect(() => {
    if (/^\/(cv|notes|exam|interview\/session|work|language)?(\/|$)/.test(pathname ?? '') || shownRef.current || !isAuthenticated || typeof window === 'undefined') return;
    const today = new Date().toISOString().slice(0, 10);
    if (sessionStorage.getItem('lang-review-reminded') === today) return;
    shownRef.current = true;
    notebookApi
      .languages()
      .then((r) => {
        const total = (r.data.data ?? []).reduce((n, l) => n + (l.dueCount || 0), 0);
        if (total <= 0) { shownRef.current = false; return; } // re-check on a later navigation
        sessionStorage.setItem('lang-review-reminded', today);
        toast(vi.current ? '📚 Đến giờ ôn tập ngôn ngữ' : '📚 Time to review your languages', {
          description: vi.current ? `Bạn có ${total} thẻ cần ôn hôm nay trong sổ tay.` : `You have ${total} card${total === 1 ? '' : 's'} due today in your notebook.`,
          duration: 9000,
          action: { label: vi.current ? 'Ôn ngay' : 'Review now', onClick: () => { window.location.href = '/language/notebook'; } },
        });
      })
      .catch(() => { shownRef.current = false; });
  }, [isAuthenticated, pathname]);

  return null;
}
