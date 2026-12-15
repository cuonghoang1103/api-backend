/**
 * CHEO — câu báo khi việc nặng bị dừng vì người dùng chuyển dự án (main/huyTheoMuc.ts). KHÔNG phải lỗi: bảng việc hiện
 * kiểu trung tính (giai 'dung'), lời gọi MCP / Trợ lý nhận nguyên câu này thay vì "SAM 2 lỗi (mã null)".
 */
export const TEN_VIEC_HUY = {
  nhip: 'Bắt nhịp',
  phuDe: 'Phụ đề tự động',
  roto: 'Roto AI',
  doSau: 'Độ sâu AI',
  bamTheo: 'Bám theo',
  hieu: 'Hiểu video',
} as const;

export const cauDungViec = (tenViec: string, tenDuAn: string): string =>
  `Đã dừng ${tenViec} vì bạn chuyển sang dự án khác — mở lại dự án "${tenDuAn}" để chạy lại.`;

const RE_CAU_DUNG = /Đã dừng [^\n]+? vì bạn chuyển sang dự án khác — mở lại dự án "[^"\n]*" để chạy lại\./;

/** Lấy câu "Đã dừng … để chạy lại." nếu chuỗi lỗi mang nó (kể cả khi bị bọc tiền tố), không thì null. */
export const layCauDung = (s: string | null | undefined): string | null => (s ? RE_CAU_DUNG.exec(s)?.[0] ?? null : null);
