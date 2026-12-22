/** Những ngày đã có trang bài học kiểu mới. Đợt đầu chỉ Ngày 1 của Tập 1; ngày khác mở bằng giao diện cũ (22/12/2026). */
const NGAY_MOI: Record<string, readonly number[]> = { sach1: [1] };
export const ngayBanMoi = (stage: string, n: number) => !!NGAY_MOI[stage]?.includes(n);
