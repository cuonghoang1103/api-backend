/** CT Design v1 switch. Site-wide default comes from NEXT_PUBLIC_UI_V2 at build time ('0' = off, anything else = on).
 *  Per browser: ?ui=v1 / ?ui=v2 in the URL (remembered in localStorage 'ui-v2'), or localStorage.setItem('ui-v2','0'|'1'). */
export const UI_V2_DEFAULT = process.env.NEXT_PUBLIC_UI_V2 !== '0';
export const UI_V2_BOOT_SCRIPT = `try{var u=document.documentElement,m=location.search.match(/[?&]ui=(v1|v2)(?:&|$)/);if(m)localStorage.setItem('ui-v2',m[1]==='v2'?'1':'0');var k=localStorage.getItem('ui-v2');if(k==='1'||(k!=='0'&&${UI_V2_DEFAULT ? 'true' : 'false'}))u.classList.add('ui-v2')}catch(e){${UI_V2_DEFAULT ? "document.documentElement.classList.add('ui-v2')" : ''}}`;

/**
 * Bật/tắt theo đúng luật của UI_V2_BOOT_SCRIPT, rồi ĐẢM BẢO lớp `ui-v2` trên <html> khớp. Trả về true khi đang bật.
 *
 * Vì sao cần (07/12/2026): khi hydrate lỗi ở gốc (mạng chậm, tiện ích trình duyệt sửa DOM, Google Dịch…), React 18 dựng
 * lại cả cây từ đầu và tạo lại <html> theo props trong layout — không có lớp nào ⇒ mất `ui-v2` dù người dùng đang ở bản
 * mới (đo được: trang chủ rơi về giao diện cũ). Chủ đề sáng/tối tự gắn lại nhờ ThemeProvider; `ui-v2` thì chưa ai gắn lại.
 * Chỉ chạy ở trình duyệt, sau khi gắn.
 */
/** Đọc nhanh lớp `ui-v2` trên <html> ở trình duyệt (máy chủ ⇒ false). Dùng cho chữ phụ không cần hook,
 *  vd. bỏ "Hoạt động N phút trước" dưới ui-v2 (user chốt 20/12/2026: chỉ hiện "đang online"). */
export function laUiV2(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('ui-v2');
}

export function apLopUiV2(): boolean {
  let bat = UI_V2_DEFAULT;
  try {
    const m = location.search.match(/[?&]ui=(v1|v2)(?:&|$)/);
    if (m) localStorage.setItem('ui-v2', m[1] === 'v2' ? '1' : '0');
    const k = localStorage.getItem('ui-v2');
    bat = k === '1' || (k !== '0' && UI_V2_DEFAULT);
  } catch {
    /* localStorage bị chặn ⇒ theo mặc định của bản build, như script khởi động */
  }
  document.documentElement.classList.toggle('ui-v2', bat);
  return bat;
}
