/**
 * Thời gian làm bài — máy chủ tự tính, KHÔNG nhận số của trình duyệt (WEB-26).
 * Trình duyệt từng gửi "số giây kể từ lúc mở trang" nên tải lại trang rồi "Tiếp tục" là mất phần đã làm.
 * Phòng thi không có nút tạm dừng: tính liền từ lúc bắt đầu lượt tới lúc nộp, có hạn giờ thì chặn ở hạn giờ.
 */
export function thoiGianLamGiay(
  luot: { startedAt: Date; expiresAt?: Date | null },
  nopLuc: Date | number = Date.now(),
): number {
  const nop = typeof nopLuc === 'number' ? nopLuc : nopLuc.getTime();
  const het = luot.expiresAt ? Math.min(nop, luot.expiresAt.getTime()) : nop;
  return Math.max(0, Math.floor((het - luot.startedAt.getTime()) / 1000));
}
