/** Kiểu chung của kho lời nhắn. `Cap`: [tiếng Việt, tiếng Anh, mã mẹo]. Mã mẹo trỏ tới câu hỏi đáp đã soát trong src/services/kienThucCuongThai/hoiDapWeb.ts (có test). */
import type { ViecRobot } from '../dang';

export type Cap = readonly [vi: string, en: string, nguon?: string];
export interface Nhom { /** động tác gọi qua dien(), tên trong KICH_BAN (dang.ts); đổi bộ diễn thì chỉ sửa tên ở đây */ dong: ViecRobot; /** câu điền sẵn vào ô chat khi chạm bong bóng, người dùng tự bấm gửi */ hoi: readonly [string, string]; cau: readonly Cap[] }
