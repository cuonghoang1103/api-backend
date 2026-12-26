'use client';
/** Video giảng của bài đang mở là của một bài đứng trước ⇒ nhắc để khỏi xem hai lần. Dùng chung cho giao diện trang học cũ và v2. */
import type { Course, LessonDto, VideoTrackKey } from '@/types';
import { giaiMa } from '../khoa/v2/chuKhoaV2';
import { pickLang } from '../../../lib/utils';

export function NhacVideoChung({ course, bai, track, locale, onChonBai, v2 = false }: {
  course: Course; bai: Pick<LessonDto, 'videoChungVoi'>; track: VideoTrackKey | null; locale: 'vi' | 'en'; onChonBai: (l: LessonDto) => void; v2?: boolean;
}) {
  const chung = bai.videoChungVoi;
  if (track !== 'VI' || !chung) return null;
  const goc = course.sections?.flatMap((s) => s.lessons || []).find((l) => l.id === chung.id);
  const ten = giaiMa(pickLang(chung.title, locale));
  const en = locale === 'en';
  return (
    <p className={v2 ? 'text-ct-sm text-ct-text-2' : 'mt-2 text-sm text-text-secondary'}>
      {en ? 'This is the same video as ' : 'Video này cũng là video của bài '}
      {goc
        ? <button type="button" onClick={() => onChonBai(goc)} className={`text-left font-semibold underline underline-offset-2 ${v2 ? 'text-ct-accent-text' : 'text-neon-violet'}`}>{ten}</button>
        : <span className="font-semibold">{ten}</span>}
      {en ? '. If you watched it there, skip the video and read the text below.' : '. Nếu đã xem ở đó, bạn bỏ qua video và đọc phần chữ bên dưới.'}
    </p>
  );
}
