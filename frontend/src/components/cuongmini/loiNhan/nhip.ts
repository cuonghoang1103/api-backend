/**
 * Nhịp của bong bóng lời nhắn (24/12/2026): lúc nào được hiện. Thuần, không đụng DOM, có test. Tách khỏi kho câu để trang chỉ tải kho khi thật sự sắp nói.
 */
import { trangEm } from '../dieuKhienRobot';

/** rảnh tay bao lâu thì hiện */ export const RANH = 25_000;
/** rảnh lâu quá coi như đã rời máy: thôi, đợi người dùng quay lại */ export const VANG_MAT = 180_000;
/** hai lời nhắn cách nhau */ export const CACH_NHAU = 4 * 60_000;
export const MOI_PHIEN = 6;
export const HIEN = 6_000;
/** trang đọc (bài học, sách, phòng ôn): ngừng cuộn chừng này mới tính là không còn đọc */ export const YEN_KHI_DOC = 120_000;
/** bấm dấu x bao nhiêu lần trong ngày thì nghỉ hết ngày */ export const BO_LA_NGHI = 2;
/** số câu gần nhất không được lặp */ export const NHO_CAU = 30;

/** Đang thi, gọi thoại, phỏng vấn, xem video, chơi, trả tiền, đăng nhập: không bao giờ hiện. Sảnh ngoại ngữ có lời nói riêng của nó. */
const TRANG_CAM = /^\/(?:exam\/(?:phong|phong-chu|mo-phong|attempt|\d+)|voice|interview|vo|phong-video|nhung-video|feed\/video|playground|games\/[^/]+|checkout|cart|payment|messages|login|register|verify-otp|verify-email|forgot-password|reset-password|oauth-callback|dang-nhap-app|offline|xem-thu|creator|admin|(?:maker|net|cpu|os|dev)-lab)(?:\/|$)|^\/language$|^\/language\/[^/]+\/(?:roleplay|conversation|listening|tro-choi|viet-chu|ielts\/thi-may)(?:\/|$)|^\/code-lab\/phong-van\/[^/]+/;
export const trangCam = (duong: string): boolean => TRANG_CAM.test(duong);

/** Trang có hai địa chỉ (/courses và /vi/courses) là một trang: đổi ngôn ngữ không được coi là sang trang khác. */
export const boNgon = (duong: string): string => duong.replace(/^\/vi(?=\/|$)/, '') || '/';

export interface Canh {
  duong: string; bat: boolean; an: boolean; /** khung chat đang mở hay đang trả lời */ banChat: boolean; /** màn chào, cuộc gọi gia sư */ manDay: boolean; /** con trỏ đang ở ô nhập */ go: boolean; video: boolean; hopThoai: boolean; cuon: boolean; /** khách ghé chơi hay cảnh khác đang diễn trên nút */ dangTro: boolean;
  /** ms từ lần cuối động tới trang */ yen: number; /** ms từ lần cuộn gần nhất */ tuCuon: number; /** ms từ lời nhắn trước, null = chưa có */ tuLanTruoc: number | null; daHien: number; /** số lần bấm x hôm nay */ boHomNay: number;
}
export type LyDo = 'tat' | 'an' | 'cam' | 'chat' | 'manDay' | 'go' | 'video' | 'hopThoai' | 'cuon' | 'tro' | 'dangDoc' | 'chuaRanh' | 'vangMat' | 'moiHien' | 'hetPhien' | 'nghiNgay';
/** null = được hiện; không thì vì sao. */
export function vuong(c: Canh): LyDo | null {
  if (!c.bat) return 'tat'; if (c.boHomNay >= BO_LA_NGHI) return 'nghiNgay'; if (c.daHien >= MOI_PHIEN) return 'hetPhien'; if (trangCam(c.duong)) return 'cam';
  if (c.tuLanTruoc !== null && c.tuLanTruoc < CACH_NHAU) return 'moiHien'; if (c.an) return 'an'; if (c.banChat) return 'chat'; if (c.manDay) return 'manDay'; if (c.go) return 'go'; if (c.video) return 'video'; if (c.hopThoai) return 'hopThoai'; if (c.cuon) return 'cuon'; if (c.dangTro) return 'tro';
  if (c.yen < RANH) return 'chuaRanh'; if (c.yen > VANG_MAT) return 'vangMat'; if (trangEm(c.duong) && c.tuCuon < YEN_KHI_DOC) return 'dangDoc'; return null;
}
