'use client';

/**
 * Song ngữ cho khung chat: `const L = useL(); L('Gửi', 'Send')` — cùng quy ước `L(vi, en)` với ChatModal/Footer, ngôn ngữ
 * lấy từ LocaleContext (cookie `locale`).
 *
 * - `L(vi)` một tham số: dùng cho chữ nằm trong hằng ngoài component (danh mục kỹ năng, mẫu tác vụ…) — tra `CHU_EN`,
 *   không có thì giữ nguyên tiếng Việt.
 * - Hàm trả về GIỮ NGUYÊN danh tính qua các lần render nhưng luôn đọc ngôn ngữ mới nhất ⇒ dùng được trong useCallback/
 *   useEffect đã có sẵn mà không phải thêm phụ thuộc. Riêng useMemo chứa chữ thì phải thêm `locale` vào phụ thuộc.
 */
import { useRef } from 'react';
import { useTranslation } from '@/hooks/useTranslation';
import { CHU_EN } from './chuChatEn';

export type HamL = (vi: string, en?: string) => string;

export function useL(): HamL {
  const { locale } = useTranslation();
  const nn = useRef(locale);
  nn.current = locale;
  const ham = useRef<HamL>((vi, en) => (nn.current === 'vi' ? vi : en ?? CHU_EN[vi] ?? vi));
  return ham.current;
}
