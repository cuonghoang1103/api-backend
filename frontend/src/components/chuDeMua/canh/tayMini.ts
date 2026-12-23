/** Cỡ CuongMini trong cảnh và phép đổi từ hệ 168×165 của bản vẽ robot ra toạ độ sân. */
import type { DangRobot } from '../../cuongmini/hinhRobot';

export interface DangCanh { dang?: DangRobot; khung?: number; mood?: 'thuong' | 'vay' | 'mung'; /** chỗ đặt vật đang cầm */ tay: readonly [number, number] }
export const CO_MINI = 104, TI = CO_MINI / 168, CAO_MINI = Math.round(CO_MINI * 0.98);
/** Điểm trong robot ⇒ điểm trên sân: x tính từ mép trái sân, y tính từ đáy lên. */
export const raSan = (x: number, trai: boolean, p: readonly [number, number]): readonly [number, number] => [x + (trai ? CO_MINI - p[0] * TI : p[0] * TI), CAO_MINI - p[1] * TI - 2];
