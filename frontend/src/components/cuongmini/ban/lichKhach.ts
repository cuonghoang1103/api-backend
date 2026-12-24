/**
 * Khách ghé chơi (24/12/2026): thỉnh thoảng một bạn ở làng pixel đi tới cạnh CuongMini, chơi một trò vài giây rồi về. Phần QUYẾT ĐỊNH, thuần, có test.
 * Mỗi trang vẫn một CuongMini: đây là khách. Không bao giờ che chữ hay nút: chỗ đứng có gì thì thôi, hẹn lần khác.
 */
import type { TenBan } from './daBan';
import type { TroNhom } from './troNhom';

/** CÔNG TẮC. Chủ web duyệt hình bảy bạn và trò này ngày 24/12/2026. Muốn tắt cả web thì đổi thành false. */
export const KHACH_GHE_BAT = true as boolean;
export const LAN_DAU = 150_000; export const CACH_NHAU = 6 * 60_000; export const MOI_PHIEN = 3;
export interface Canh { /** trang học, phòng thi, trình đọc */ em: boolean; rong: number; mucDu: boolean; giam: boolean; /** khung chat mở, đang trả lời */ ban: boolean; cuon: boolean; an: boolean; /** ms từ lúc mở trang */ tuoi: number; /** ms từ lần khách trước, null = chưa có */ tuLanTruoc: number | null; daGhe: number; /** ms từ lần cuối động chuột, gõ phím */ yen: number; /** robot có đang thức và rảnh */ ranh: boolean }
/** Có mời khách lúc này không. Người dùng vừa thao tác xong thì đợi; bỏ đi lâu rồi thì thôi, không ai xem. */
export const nenMoi = (c: Canh): boolean => !c.em && !c.an && !c.ban && !c.cuon && !c.giam && c.mucDu && c.ranh && c.rong >= 1024 && c.daGhe < MOI_PHIEN && c.tuoi >= LAN_DAU && (c.tuLanTruoc === null || c.tuLanTruoc >= CACH_NHAU) && c.yen >= 3000 && c.yen <= 60_000;
/** Ai tới, theo trang đang xem: đúng bạn phụ trách góc đó; trang khác thì lần lượt. */
const THEO_TRANG: ReadonlyArray<[string, TenBan]> = [['/code-lab', 'coder'], ['/academy', 'tutor'], ['/roadmap', 'researcher'], ['/exam', 'reviewer'], ['/language', 'translator'], ['/work', 'builder'], ['/ai-code', 'buddy']];
const LUOT: readonly TenBan[] = ['coder', 'translator', 'tutor', 'buddy', 'researcher', 'reviewer', 'builder'];
export const khachCua = (duong: string, lan: number): TenBan => (lan === 0 ? THEO_TRANG.find(([d]) => duong === d || duong.startsWith(`${d}/`))?.[1] : undefined) ?? LUOT[Math.abs(lan) % LUOT.length];
/** Máy yếu không có khách: hai người cùng diễn tốn gấp đôi. Xét riêng ở đây, không trông vào mức mặc định của `mucMay`. Ai tự chọn Đầy đủ trong Cài đặt thì vẫn có. */
export const mayDuKhach = (n: { hardwareConcurrency?: number; deviceMemory?: number; connection?: { saveData?: boolean } }, tuChonDu: boolean): boolean => tuChonDu || ((n.hardwareConcurrency ?? 8) > 4 && (n.deviceMemory ?? 8) > 4 && !n.connection?.saveData);
/** Khách đi vào từ cách chỗ đứng bao xa (px). */
export const DUONG_DI = 46;
/** Trò hai người vừa chỗ ở góc trang. Sưởi lửa chỉ mùa đông. */
export const troKhach = (lan: number, dong: boolean): TroNhom => { const ds: TroNhom[] = dong ? ['dapTay', 'suoiLua', 'nhay'] : ['dapTay', 'nhay']; return ds[Math.abs(lan) % ds.length]; };
