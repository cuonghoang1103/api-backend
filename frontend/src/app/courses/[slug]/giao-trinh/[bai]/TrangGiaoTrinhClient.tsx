'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { coursesApi } from '@/lib/api';
import { useTheme } from '@/context/ThemeContext';
import { useTranslation } from '@/context/LocaleContext';
import { useAuthStore } from '@/store/authStore';
import GiaoTrinh from '@/components/courses/giao-trinh/GiaoTrinh';
import type { GiaoTrinhBai } from '@/components/courses/giao-trinh/kieu';
import s from './trang.module.css';

export default function TrangGiaoTrinhClient({ slug, bai, banDau }: { slug: string; bai: string; banDau: GiaoTrinhBai | null }) {
  const { locale } = useTranslation();
  const ngon = locale === 'en' ? 'en' : 'vi';
  const en = ngon === 'en';
  const { theme, toggleTheme } = useTheme();
  const dangNhap = useAuthStore((x) => x.isAuthenticated);
  const [d, setD] = useState(banDau);
  const [hong, setHong] = useState(false);
  useEffect(() => {
    let song = true;
    coursesApi.getGiaoTrinh(slug, bai, ngon).then((r) => { if (song) { setD(r.data?.data ?? null); setHong(false); } }).catch(() => { if (song) setHong(true); });
    return () => { song = false; };
  }, [slug, bai, ngon, dangNhap]);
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
          <button type="button" onClick={toggleTheme}>{theme === 'dark' ? (en ? 'Light' : 'Nền sáng') : (en ? 'Dark' : 'Nền tối')}</button>
        </div>
        {d && <>
          <h1>{d.ten}</h1>
          <p className={s.phu}>{phu}</p>
          {d.coNoiDung && !d.dangSoan
            ? <GiaoTrinh bai={d} ngon={ngon} daDangNhap={dangNhap} duongVe={`/courses/${slug}/giao-trinh/${bai}`} />
            : <p>{d.moTa}</p>}
          <p className={s.cuoi}><Link href={vaoHoc}>{en ? 'Open the full lesson' : 'Vào học bài đầy đủ'}</Link></p>
        </>}
        {!d && hong && <p role="alert">{en ? 'This lesson could not be loaded. Try again in a moment.' : 'Chưa tải được bài này. Bạn thử lại sau một lát.'}</p>}
      </div>
    </main>
  );
}
