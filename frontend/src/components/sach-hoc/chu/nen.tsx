'use client';

/**
 * Nền chung cho chữ giao diện hai thứ tiếng của khoá học kiểu sách (23/12/2026).
 * Mỗi mảng một từ điển `{ vi, en }` cùng khung (`en: typeof vi` ⇒ thiếu khoá là lỗi kiểu); component lấy chữ bằng `const cx = useChu()`.
 * Chỉ là CHỮ GIAO DIỆN. Lời giảng, nghĩa từ, câu dịch nằm trong dữ liệu bài và giữ nguyên tiếng Việt.
 */
import { Fragment, useContext } from 'react';
import { LocaleContext } from '@/context/LocaleContext';

export type NgonNgu = 'vi' | 'en';

/** Ngôn ngữ giao diện đang chọn. App desktop dựng trang này ngoài LocaleProvider ⇒ tiếng Việt như cũ. */
export const useNgonNgu = (): NgonNgu => useContext(LocaleContext)?.locale ?? 'vi';

export const taoChu = <T,>(chu: { vi: T; en: T }) => (): T => chu[useNgonNgu()];

/** Câu giao diện có chữ đậm: `**đậm**`. Không hiểu cú pháp nào khác (câu của bài học thì dùng Inline). */
export function Dam({ t }: { t: string }) {
  return <>{t.split('**').map((x, i) => (i % 2 ? <b key={i}>{x}</b> : <Fragment key={i}>{x}</Fragment>))}</>;
}

/** Câu có một chỗ chèn phần tử (nút, link, chữ nước ngoài): "Bấm {} để nghe". */
export function Chen({ t, children }: { t: string; children: React.ReactNode }) {
  const i = t.indexOf('{}');
  return i < 0 ? <>{t}</> : <><Dam t={t.slice(0, i)} />{children}<Dam t={t.slice(i + 2)} /></>;
}
