/**
 * Bấm vào học: CuongMini nhảy tới đúng tiệm, cửa mở, nó vẫy rồi quay lưng bước vào, khung hình tiến theo và trang học mở ra (24/12/2026).
 * Tất cả nằm trong khoảng 1,1 giây và chỉ dùng transform, opacity. Trang học được tải ngay từ lúc chạm; lệnh chuyển trang gửi khi nó đã khuất nửa mình sau cửa (chưa tới một giây sau khi chạm),
 * nên trang xong sớm thì cảnh bị cắt ngắn, người học không phải chờ thêm.
 *
 * Toạ độ tính theo phần trăm của ảnh tiệm (4 : 5,4), PHẢI khớp CUA trong scripts/hinh/pho-ngoai-ngu/xuat-anh.mjs.
 */
import type { MaTieng } from '@/lib/tienDoBaKhoa';

export type Khung = readonly [trai: number, tren: number, phai: number, duoi: number];
/** o: ô nhìn vào trong · chan: chỗ đặt chân trước cửa · rong: bề ngang robot lúc đứng ở cửa · di: đoạn bước vào trong (lệch ngang, lệch dọc, thu nhỏ còn), đều theo % bề ngang tiệm. */
export const CUA: Record<MaTieng, { o: Khung; chan: readonly [number, number]; rong: number; di: readonly [number, number, number] }> = {
  en: { o: [67.25, 51.8, 93.25, 92.3], chan: [80.4, 93.2], rong: 21, di: [-15, -5.5, 0.8] },
  ja: { o: [36.6, 66, 50.4, 93.6], chan: [43.5, 94], rong: 17.5, di: [0, -11, 0.78] },
  zh: { o: [8.4, 59.1, 26.6, 89.4], chan: [17.5, 91.2], rong: 16.5, di: [9, -4.5, 0.8] },
};
/** Mốc (ms) tính từ lúc chạm. `bay`: nhảy tới cửa. Xa thì nhảy lâu hơn một chút, không bao giờ quá 420. */
export function mocVaoCua(quangDuong: number) {
  const bay = Math.round(Math.min(420, 220 + quangDuong * 0.35)); const vay = bay + 250;
  return { bay, moCua: [Math.max(0, bay - 240), 320] as const, vay, buoc: 340, chuyen: vay + 250, tien: [Math.round(bay * 0.3), Math.round(bay * 0.7) + 630] as const, het: vay + 380 };
}
type Bam = { defaultPrevented: boolean; button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean };
/** Bấm (hoặc Enter) để đi tới, không phải để mở tab mới. */
export const bamThuong = (e: Bam) => !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
/** Bấm thường bằng chuột trái hoặc ngón tay mới diễn. Mở tab mới, bàn phím, giảm chuyển động: để trình duyệt đi thẳng. */
export function nenDien(e: Bam & { detail: number }, giamChuyenDong: boolean): boolean {
  return bamThuong(e) && e.detail > 0 && !giamChuyenDong;
}
