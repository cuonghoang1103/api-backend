'use client';
import { useEffect, type Dispatch, type SetStateAction } from 'react';
import { coursesApi } from '@/lib/api';
import { gopMoTaBai } from '@/lib/songNguKhoa';

/** Đổi sang tiếng Anh khi trang đang mở ⇒ tải thêm mô tả EN của từng bài một lần rồi ghép vào, không tải lại trang. */
export function useMoTaBaiEn<T extends { id: number; slug?: string }>(slug: string, khoa: T | null, setKhoa: Dispatch<SetStateAction<T | null>>, locale: string): void {
  const id = khoa?.id;
  const daCo = Boolean((khoa as { coEnBai?: boolean } | null)?.coEnBai);
  useEffect(() => {
    if (locale !== 'en' || !id || daCo) return;
    let bo = false;
    coursesApi.getBySlug(slug, true, true)
      .then((r) => { if (!bo && r.data?.data) setKhoa((k) => (k && k.id === id ? (gopMoTaBai(k as never, r.data.data) as T) : k)); })
      .catch(() => undefined); // không tải được ⇒ vẫn đọc tiếng Việt
    return () => { bo = true; };
  }, [slug, id, daCo, locale, setKhoa]);
}
