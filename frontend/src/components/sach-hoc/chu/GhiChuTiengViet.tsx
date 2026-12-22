'use client';

/** Một dòng nhỏ ở đầu bài khi giao diện là tiếng Anh: lời giảng vẫn viết bằng tiếng Việt. Giao diện tiếng Việt thì không hiện. */
import { useNgonNgu } from './nen';
import { useChu } from './useChu';
import s from '../course.module.css';

export function GhiChuTiengViet() {
  const cx = useChu();
  return useNgonNgu() === 'en' ? <p className={s.ghiChuTiengViet}>{cx.ghiChuTiengViet}</p> : null;
}
