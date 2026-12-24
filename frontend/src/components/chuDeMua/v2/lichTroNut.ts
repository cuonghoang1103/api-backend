/** Lịch và chỗ đứng khi CuongMini diễn trò ngay trên nút trợ lý (nút 80 px, robot 52 px). Các bước chung lấy từ lichTro.ts. */
import { BUOC, type Buoc, type Tro } from './lichTro';

export type TroNut = Extract<Tro, 'tuyet' | 'truot' | 'hung'> | 'nem';
/** Trò ngắn đi trước và nhiều lần hơn; đắp người tuyết dài nhất nên thưa nhất. */
export const TRO_NUT: readonly TroNut[] = ['nem', 'hung', 'truot', 'nem', 'hung', 'tuyet'];
export type BuocNut = Omit<Buoc, 'dang' | 'vat'> & { dang: Buoc['dang'] | 'nem'; vat?: Buoc['vat'] | 'nem' };
/** Ném cầu tuyết: lấy đà, vung, theo đà rồi nhìn theo. Quả cầu rời tay ở khung 1, bay ra góc màn rồi vỡ (nemCau ở TroTrenNut). */
const nem = (giu: number): BuocNut[] => [{ dang: 'nem', khung: 0, ms: 900, x: 14, chuyen: 520 }, { dang: 'nem', khung: 1, ms: 220, x: 14, chuyen: 120, vat: 'nem' }, { dang: 'nem', khung: 2, ms: giu, x: 14, chuyen: 320 }];
const NEM: readonly BuocNut[] = nem(3000);
export const buocNut = (t: TroNut): readonly BuocNut[] => (t === 'nem' ? NEM : BUOC[t]);
export const daiTro = (t: TroNut): number => buocNut(t).reduce((a, b) => a + b.ms, 0);
/** Mép trái robot trong nút, từ toạ độ của cảnh rộng 108 px. Trượt băng: từ -6 tới 34, giữa thân robot luôn nằm trong nút. */
export const xNut = (tro: TroNut, x: number): number => (tro === 'tuyet' ? x - 14 : tro === 'truot' ? Math.round(((x - 4) / 50) * 40) - 6 : 14);
/** Nơi quả cầu vỡ: một góc hoặc mép màn hình, tránh thanh trên và tránh chính chỗ robot đứng. Toạ độ màn. */
export function gocVo(x: number, y: number, w: number, h: number, thanh: number, ngau = Math.random()): [number, number] {
  const ds: Array<[number, number]> = [[26, h - 34], [26, thanh + 54], [w - 26, thanh + 54]]; const xa = ds.filter(([a, b]) => Math.hypot(a - x, b - y) > 240);
  const d = xa.length ? xa : ds; return d[Math.min(d.length - 1, Math.floor(ngau * d.length))];
}
