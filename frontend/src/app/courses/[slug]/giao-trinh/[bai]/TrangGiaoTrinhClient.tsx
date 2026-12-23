'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { coursesApi } from '@/lib/api';
import { useTheme } from '@/context/ThemeContext';
import { useTranslation } from '@/context/LocaleContext';
import { useAuthStore } from '@/store/authStore';
import { duongGiaoTrinh } from '@/lib/seo/giaoTrinhSeo';
import GiaoTrinh from '@/components/courses/giao-trinh/GiaoTrinh';
import type { GiaoTrinhBai } from '@/components/courses/giao-trinh/kieu';
import s from './trang.module.css';

export default function TrangGiaoTrinhClient({ slug, bai, banDau, ngonBanDau }: { slug: string; bai: string; banDau: GiaoTrinhBai | null; ngonBanDau: 'vi' | 'en' }) {
  // Tới khi đọc xong cookie, `locale` luôn là 'en' ⇒ dùng ngôn ngữ máy chủ đã đọc từ chính cookie đó.
  const { locale, isLoaded } = useTranslation();
  const ngon = isLoaded ? (locale === 'en' ? 'en' : 'vi') : ngonBanDau;

  const { theme, toggleTheme } = useTheme();
  const dangNhap = useAuthStore((x) => x.isAuthenticated);
  const [d, setD] = useState(banDau);
  // Ngôn ngữ của lần tải đang hiện: lúc vừa đổi, chữ cũ còn đó một nhịp thì nhãn cũng giữ theo nó, không trộn hai thứ tiếng.
  const [ngonD, setNgonD] = useState(ngonBanDau);
  const [hong, setHong] = useState(false);
  useEffect(() => {
    let song = true;
    coursesApi.getGiaoTrinh(slug, bai, ngon).then((r) => { if (song) { setD(r.data?.data ?? null); setNgonD(ngon); setHong(false); } }).catch(() => { if (song) setHong(true); });
    return () => { song = false; };
  }, [slug, bai, ngon, dangNhap]);
  const en = ngonD === 'en';
  const phut = d?.videoGiay ? Math.round(d.videoGiay / 60) : 0;
  const phu = d ? [
    `${en ? 'Lesson' : 'Bài'} ${d.so ?? ''}`.trim(), phut ? `video ${phut} ${en ? 'min' : 'phút'}` : '', d.thucHanh?.phut ? `${en ? 'practice' : 'thực hành'} ${d.thucHanh.phut} ${en ? 'min' : 'phút'}` : '',
  ].filter(Boolean).join(', ') : '';
  const vaoHoc = `/courses/${slug}/learn${d ? `?lessonId=${d.id}` : ''}`;
  return (
    <main className={s.trang}>
      <div className={s.khung}>
        <div className={s.dau}>
          <Link href={`/courses/${slug}`}>{en ? 'Back to the course map' : 'Về sơ đồ khoá'}</Link>
          <button type="button" onClick={toggleTheme}>{theme === 'dark' ? (en ? 'Light theme' : 'Nền sáng') : (en ? 'Dark theme' : 'Nền tối')}</button>
        </div>
        {d && <>
          <h1>{d.ten}</h1>
          <p className={s.phu}>{phu}</p>
          {d.coNoiDung && !d.dangSoan
            ? <GiaoTrinh bai={d} ngon={ngonD} daDangNhap={dangNhap} duongVe={`/courses/${slug}/giao-trinh/${bai}`} />
            : d.moTa && <p>{d.moTa}</p>}
          <p className={s.cuoi}><Link href={vaoHoc}>{en ? 'Open the full lesson' : 'Vào học bài đầy đủ'}</Link></p>
          {(d.lienTruoc || d.lienSau) && (
            <nav className={s.lienKe} aria-label={en ? 'Lessons before and after' : 'Bài trước và bài sau'}>
              {d.lienTruoc && <Link href={duongGiaoTrinh(slug, d.lienTruoc.slug)}><small>{en ? 'Previous lesson' : 'Bài trước'}</small>{d.lienTruoc.ten}</Link>}
              {d.lienSau && <Link href={duongGiaoTrinh(slug, d.lienSau.slug)} className={s.sau}><small>{en ? 'Next lesson' : 'Bài sau'}</small>{d.lienSau.ten}</Link>}
            </nav>
          )}
        </>}
        {!d && hong && <p role="alert">{ngon === 'en' ? 'This lesson could not be loaded. Try again in a moment.' : 'Chưa tải được bài này. Bạn thử lại sau một lát.'}</p>}
      </div>
    </main>
  );
}
