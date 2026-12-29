import { khiNgungCuon } from '../giacQuan';

/** Trang tải xong rồi còn đợi thêm chừng này (ms) mới bắt đầu tìm lúc rảnh. */
export const DOI_YEN = 1200;
/**
 * Máy diễn không được giành phần với lần mở trang: đợi trang tải xong, thêm một nhịp, trình duyệt báo rảnh, và không đang cuộn. Trước lúc đó robot cũ vẫn đứng đó, bấm vẫn được.
 * Người bật tiết kiệm dữ liệu thì ở lại bản cũ.
 */
export function khiTrangYen(f: () => void): void {
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return; const ranh = () => { if (document.hidden) { document.addEventListener('visibilitychange', ranh, { once: true }); return; } const chay = () => khiNgungCuon(khiTrangYen, f); if (window.requestIdleCallback) window.requestIdleCallback(chay, { timeout: 5000 }); else window.setTimeout(chay, 300); };
  const xong = () => { window.setTimeout(ranh, DOI_YEN); }; if (document.readyState === 'complete') xong(); else window.addEventListener('load', xong, { once: true });
}

