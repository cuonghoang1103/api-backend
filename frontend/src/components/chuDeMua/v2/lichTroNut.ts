/** Lịch và chỗ đứng khi CuongMini diễn trò ngay trên nút trợ lý (nút 80 px, robot 52 px). Các bước lấy từ lichTro.ts. */
import type { Tro } from './lichTro';

export const TRO_NUT: readonly Tro[] = ['tuyet', 'truot', 'hung'];
/** [ít nhất, thêm ngẫu nhiên] mili giây trước trò đầu và giữa hai trò: thỉnh thoảng mới diễn, phần lớn thời gian đứng yên. */
export const NGHI_NUT = { dau: [14_000, 12_000], giua: [50_000, 40_000] } as const;
/** Mép trái robot trong nút, từ toạ độ của cảnh rộng 108 px. Trượt băng: từ -6 tới 34, giữa thân robot luôn nằm trong nút. */
export const xNut = (tro: Tro, x: number): number => (tro === 'tuyet' ? 28 : tro === 'truot' ? Math.round(((x - 4) / 50) * 40) - 6 : 14);
export const chonTroNut = (cu: Tro | null, r = Math.random()): Tro => { const k = TRO_NUT.filter((x) => x !== cu); return k[Math.min(k.length - 1, Math.floor(r * k.length))]; };
