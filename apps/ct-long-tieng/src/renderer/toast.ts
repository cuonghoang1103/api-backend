/**
 * Báo nhanh (toast) từ BẤT KỲ component nào — không cần truyền `baoToast` qua props. App lắng nghe sự kiện này và hiện
 * cùng ô `.toast` với `useToast`. Dùng thay `window.alert` (alert chặn cả app và trông lạc giọng).
 */
export const SU_KIEN_TOAST = 'ctlt-toast';

export function baoToastChung(chu: string): void {
  window.dispatchEvent(new CustomEvent<string>(SU_KIEN_TOAST, { detail: chu }));
}
