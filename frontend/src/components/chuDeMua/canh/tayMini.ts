/**
 * Dáng và chỗ hai bàn tay của CuongMini dùng trong cảnh, một nơi duy nhất. Hệ 168×165 của bản vẽ robot (components/cuongmini). Đồ vật trong cảnh lấy chỗ từ
 * đây nên tay luôn chạm đúng vật.
 */
export interface DangCanh { dang?: 'dapTuyet' | 'ngoi' | 'hungTuyet' | 'cam'; khung?: number; mood?: 'thuong' | 'vay' | 'vui'; /** giữa hai bàn tay */ tay: readonly [number, number] }
export const CO_MINI = 104, TI = CO_MINI / 168, CAO_MINI = Math.round(CO_MINI * 0.98);
/** Điểm trong robot ⇒ điểm trên sân: x tính từ mép trái sân, y tính từ đáy lên. */
export const raSan = (x: number, trai: boolean, p: readonly [number, number]): readonly [number, number] => [x + (trai ? CO_MINI - p[0] * TI : p[0] * TI), CAO_MINI - p[1] * TI - 2];
