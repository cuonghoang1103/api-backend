/** Mức hiệu ứng mùa: Đầy đủ / Nhẹ / Tắt, và luật của nút nhanh ở góc (25/12/2026). Thuần, có test. */
export type MucHieuUng = 'day' | 'nhe' | 'tat';
/** bat: đang chạy đúng ý người dùng · nheTuDong: phao cứu vừa hạ, người dùng chưa chọn · tat: đã tắt */
export type TrangThaiNut = 'bat' | 'nheTuDong' | 'tat';
export interface LucNut { muc: MucHieuUng; /** mức đang chạy thật, đọc từ mucMay */ mucMay: 'du' | 'nhe'; /** người dùng đã tự chọn mức */ daChon: boolean; /** người dùng chọn chủ đề "Tắt" trong bảng */ tatChuDe: boolean }
export const trangThaiNut = (l: LucNut): TrangThaiNut => (l.muc === 'tat' || l.tatChuDe ? 'tat' : l.mucMay === 'nhe' && !l.daChon ? 'nheTuDong' : 'bat');
/** Một chạm thì sang mức nào. Đang tắt: bật lại đúng mức đã chọn trước đó, chưa chọn thì đầy đủ. Đang bị hạ: bật đủ. */
export const chamNut = (t: TrangThaiNut, mucNho: 'day' | 'nhe'): MucHieuUng => (t === 'bat' ? 'tat' : t === 'nheTuDong' ? 'day' : mucNho);
