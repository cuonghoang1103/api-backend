'use client';

/**
 * Chữ giao diện song ngữ cho Bảng tin (21/12/2026).
 *
 * Bảng tin vốn viết tiếng Việt cứng, nhưng vài chỗ còn sót tiếng Anh ("Write a
 * comment… (type @ to tag)", "Public", "Cancel", "Post", "Poll question"…).
 * Thay vì dịch cứng sang tiếng Việt, các chỗ đó đi theo NGÔN NGỮ CỦA TRANG
 * (cookie `locale` + sự kiện `locale-changed`, cùng nguồn với useProjectLang):
 * giao diện Việt thấy tiếng Việt, giao diện Anh thấy tiếng Anh.
 */
import { useTranslation } from '@/hooks/useTranslation';

export function useFeedL() {
  const { locale } = useTranslation();
  const en = locale === 'en';
  return { en, L: (vi: string, enText: string) => (en ? enText : vi) };
}
