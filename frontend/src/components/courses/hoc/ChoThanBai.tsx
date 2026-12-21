'use client';

import type { LessonDto } from '@/types';

/**
 * Khung chờ / báo lỗi cho THÂN BÀI (22/12/2026). Trang học tải khoá ở bản gọn rồi tải thân từng bài: `content === undefined`
 * nghĩa là chưa về; bài không có chữ thì máy chủ trả `null`.
 */
export default function ChoThanBai({ bai, locale, onThuLai }: { bai: LessonDto; locale: 'en' | 'vi'; onThuLai: () => void }) {
  const en = locale === 'en';
  if (bai.taiLoi) {
    return (
      <div role="alert" className="mt-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 text-sm text-text-secondary">
        {en ? 'Could not load this lesson.' : 'Chưa tải được nội dung bài này.'}{' '}
        <button type="button" onClick={onThuLai} className="font-semibold text-tone-violet underline underline-offset-2">
          {en ? 'Try again' : 'Thử lại'}
        </button>
      </div>
    );
  }
  if (bai.content !== undefined) return null;
  return (
    <div className="mt-6 space-y-3" role="status" aria-label={en ? 'Loading the lesson…' : 'Đang tải bài học…'}>
      {['w-full', 'w-11/12', 'w-full', 'w-5/6', 'w-2/3'].map((w, i) => (
        <span key={i} className={`ct-skel block h-4 rounded ${w}`} aria-hidden />
      ))}
    </div>
  );
}
