/**
 * Ngôn ngữ của `<html lang>` (22/12/2026) — THUẦN, dùng chung cho script chạy trước lần vẽ đầu (app/layout.tsx) và test.
 *
 * Máy chủ luôn gửi `lang="en"`: HTML dựng sẵn là bản tiếng Anh (LocaleProvider khởi tạo 'en' cả ở server lẫn lần vẽ đầu),
 * nên khách mới và bot nhận đúng cặp nội dung/ngôn ngữ. Người đã chọn tiếng Việt có cookie `locale=vi` ⇒ script này đổi
 * thuộc tính trước khi trình đọc màn hình đọc trang. Địa chỉ /vi/… (lib/diaChiNgonNgu.ts) luôn là "vi", bất kể cookie. KHÔNG đọc cookies() ở layout gốc: làm vậy là MỌI trang tĩnh/ISR
 * thành trang động chỉ vì một thuộc tính.
 *
 * Chạy test từ gốc repo: npx tsx --test frontend/src/context/localeBoot.test.ts
 */
export const DEFAULT_HTML_LANG = 'en';

/** Tự đủ (không import) vì được nhúng thẳng vào HTML. `<html>` đã có suppressHydrationWarning ⇒ không cảnh báo hydrate. */
export const LOCALE_BOOT_SCRIPT =
  "try{var m=/^\\/vi\\//.test(location.pathname)?[0,'vi']:document.cookie.match(/(?:^|; )locale=(vi|en)(?:;|$)/);if(m)document.documentElement.lang=m[1]}catch(e){}";
