/** Lịch và chỗ đứng khi CuongMini diễn trò ngay trên nút trợ lý (nút 80 px, robot 52 px). Các bước chung lấy từ lichTro.ts. */
import { BUOC, type Tro, type Vat } from './lichTro';

export type TroNut = Tro | 'nem';
/** Mùa đông. Mùa khác lấy `troNut` trong boLe.ts, luôn có thêm 'nem' (ném lá, hoa, kẹo). */
export const TRO_NUT = ['nem', 'tuyet', 'truot', 'hung'] as const satisfies readonly TroNut[];
export interface BuocNut { dang: 'dapTuyet' | 'truot' | 'ngoi' | 'hungTuyet' | 'cam' | 'nem'; khung: number; ms: number; x: number; nghieng?: number; lat?: boolean; truot?: number; y?: number; muc?: number; vat?: Vat | 'nem' }
/** Ném cầu tuyết: lấy đà, ném, đứng cười. Quả cầu bay ra góc màn rồi vỡ (nemCau ở TroTrenNut). */
const NEM: readonly BuocNut[] = [{ dang: 'nem', khung: 0, ms: 900, x: 14, nghieng: 8, truot: 700 }, { dang: 'nem', khung: 1, ms: 700, x: 14, nghieng: -8, truot: 120, vat: 'nem' }, { dang: 'nem', khung: 1, ms: 1500, x: 14, nghieng: 0, truot: 400 }, { dang: 'nem', khung: 0, ms: 800, x: 14, nghieng: 8, truot: 600 }, { dang: 'nem', khung: 1, ms: 700, x: 14, nghieng: -8, truot: 120, vat: 'nem' }, { dang: 'nem', khung: 1, ms: 2200, x: 14, nghieng: 0, truot: 400 }];
export const buocNut = (t: TroNut): readonly BuocNut[] => (t === 'nem' ? NEM : BUOC[t]);
export const daiTro = (t: TroNut): number => buocNut(t).reduce((a, b) => a + b.ms, 0);
/** Mép trái robot trong nút, từ toạ độ của cảnh rộng 108 px. Trượt băng: từ -6 tới 34, giữa thân robot luôn nằm trong nút. */
export const xNut = (tro: TroNut, x: number): number => (tro === 'tuyet' ? 28 : tro === 'truot' ? Math.round(((x - 4) / 50) * 40) - 6 : 14);
/** Mùa khác: cảnh rộng 108 px đặt lệch trái để thân robot nằm giữa nút; đồ vật dựng bên trái robot nên tràn ra ngoài nút một chút. */
export const lechCanh = (t: TroNut): number => (t !== 'nem' && BUOC[t][0].x >= 40 ? -28 : -14);
/** Nơi quả cầu vỡ: một góc hoặc mép màn hình, tránh thanh trên và tránh chính chỗ robot đứng. Toạ độ màn. */
export function gocVo(x: number, y: number, w: number, h: number, thanh: number, ngau = Math.random()): [number, number] {
  const ds: Array<[number, number]> = [[26, h - 34], [26, thanh + 54], [w - 26, thanh + 54]]; const xa = ds.filter(([a, b]) => Math.hypot(a - x, b - y) > 240);
  const d = xa.length ? xa : ds; return d[Math.min(d.length - 1, Math.floor(ngau * d.length))];
}
