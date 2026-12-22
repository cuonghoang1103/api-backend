'use client';
/**
 * Lấy chữ hai thứ tiếng cho các trang Ngoại ngữ. Mỗi nhóm trang một tệp cạnh đây ({ vi, en } cùng kiểu, thiếu khoá là tsc đỏ);
 * trang gọi `const tx = useChu(CHU_…)`. Đổi ngôn ngữ web là đổi ngay. Test: chu.test.ts.
 */
import { useEffect, useRef } from 'react';
import { useTranslation } from '@/context/LocaleContext';
import type { Tieng } from './so';

export { loiMayChu, maVung, so, tenTieng, type Tieng, type V } from './so';

export const useTieng = (): Tieng => (useTranslation().locale === 'vi' ? 'vi' : 'en');
/** Hai bảng là hằng nên `tx` dùng thẳng trong mảng phụ thuộc được. */
export const useChu = <T,>(bang: { vi: T; en: T }): T => bang[useTieng()];

/** Giá trị mới nhất để đọc trong lời gọi chạy trễ (tải dữ liệu, hẹn giờ) mà không làm effect chạy lại khi đổi ngôn ngữ. */
export function useMoiNhat<T>(giaTri: T) {
  const o = useRef(giaTri);
  useEffect(() => { o.current = giaTri; });
  return o;
}
