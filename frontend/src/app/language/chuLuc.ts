import { chonNgonNgu } from '@/lib/ngonNguChung';

/** Bộ chữ theo ngôn ngữ ĐANG chọn, đọc lúc sự việc xảy ra (lỗi mạng trong effect, đọc to sau khi hẹn giờ) — biến `tx` của lần vẽ đầu luôn là tiếng Anh. */
export const chuLuc = <T,>(chu: Record<'vi' | 'en', T>): T => chu[chonNgonNgu(null, document.cookie)];
