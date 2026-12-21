/**
 * Màn hình logo lúc mở (`#app-splash`) — khi nào HIỆN (22/12/2026).
 *
 * Splash sinh ra cho PWA mở từ màn hình chính (07/2026): che khoảng trắng trước khi app sẵn sàng. Nhưng nó nằm trong
 * layout gốc nên phủ kín MỌI trang tới khi React hydrate xong + 400 ms, kể cả trang con mà HTML máy chủ đã có đủ chữ.
 * Nay chỉ hiện khi mở như app (standalone) hoặc vào trang chủ; trang con thấy nội dung ngay.
 *
 * Mặc định CSS là ẨN; script chạy đồng bộ ngay trong <body> mới bật bằng `<html data-splash>` ⇒ trình duyệt tắt JS và máy đọc
 * trang không còn bị kẹt sau lớp phủ. Chỉ đổi thuộc tính, KHÔNG gỡ nút khỏi DOM (gỡ trước hydrate ⇒ React #418).
 */
export const BOOT_SPLASH_SCRIPT =
  "try{if(location.pathname==='/'||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches){"
  + "var d=document.documentElement;d.setAttribute('data-splash','');"
  + "setTimeout(function(){var s=document.getElementById('app-splash');if(s)s.classList.add('app-splash--hide');"
  + "setTimeout(function(){d.removeAttribute('data-splash')},500)},7000)}}catch(e){}";
