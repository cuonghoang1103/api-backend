'use client';
/** Cổng của trang: theo cài đặt quyền trang nhạc (mọi người / Pro / chỉ chủ máy), hỏi máy chủ qua /music/access. Không vào được thì chỉ đường tới tiếng nền ở bài học. */
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/context/LocaleContext';
import { useMusicAccess } from '@/hooks/useMusicAccess';
import { chuKhongGian } from '@/lib/khongGian/chu';
import { useAuthStore } from '@/store/authStore';

export default function CongKhongGian({ children }: { children: ReactNode }) {
  const { hasAccess, isLoading, mode } = useMusicAccess(), { locale } = useTranslation(), t = chuKhongGian(locale), vao = useAuthStore((s) => s.isAuthenticated);
  if (hasAccess) return <>{children}</>;
  if (isLoading) return <div className="min-h-[70vh]" aria-busy="true" />;
  // Mức "chỉ chủ máy": mua Pro cũng không vào được, đừng mời.
  const rieng = mode === 'ADMIN_ONLY';
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-start justify-center gap-4 px-6 pb-24 pt-24">
      <h1 className="text-3xl font-bold leading-tight text-ct-text">{rieng ? t.khoaRieng : t.khoaTieuDe}</h1>
      <p className="text-ct-body text-ct-text-2">{t.khoaThan}</p>
      <div className="flex flex-wrap gap-3">
        {!rieng && <Button href="/pro" size="lg">{t.xemGoi}</Button>}
        <Button href="/courses" size="lg" variant={rieng ? 'primary' : 'secondary'}>{t.veHoc}</Button>
        {!vao && <Button href="/login?redirect=/music/khong-gian" size="lg" variant="ghost">{t.dangNhap}</Button>}
      </div>
    </section>
  );
}
