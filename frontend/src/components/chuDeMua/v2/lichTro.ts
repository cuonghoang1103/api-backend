/** Kịch bản bốn trò của CuongMini. Thuần dữ liệu, có test. Khung cảnh rộng 108 px, robot rộng 52 px; `x` = mép trái robot. */
export type Tro = 'tuyet' | 'truot' | 'cacao' | 'hung';
export const DS_TRO: readonly Tro[] = ['tuyet', 'truot', 'cacao', 'hung'];
export interface Buoc { dang: 'dapTuyet' | 'truot' | 'ngoi' | 'hungTuyet'; khung: number; ms: number; x: number; /** độ */ nghieng?: number; lat?: boolean; /** ms trượt tới x */ truot?: number; /** người tuyết đắp tới đâu, bỏ trống = đang tan đi */ muc?: number; vat?: 'bong' | 'vun' }
const d = (khung: number, ms: number, muc: number | undefined, vat?: Buoc['vat']): Buoc => ({ dang: 'dapTuyet', khung, ms, x: 42, muc, vat });
const t = (khung: number, ms: number, x: number, nghieng: number, lat = false, vat?: Buoc['vat']): Buoc => ({ dang: 'truot', khung, ms, x, nghieng, lat, truot: Math.min(ms, 900), vat });
export const BUOC: Record<Tro, readonly Buoc[]> = {
  tuyet: [d(0, 420, 0), d(1, 420, 0), d(0, 420, 0), d(1, 420, 1), d(0, 420, 1), d(1, 420, 1), d(0, 700, 1), d(1, 800, 2), d(0, 600, 2), d(1, 900, 3), d(0, 700, 3), d(1, 900, 4), d(3, 520, 5), d(0, 380, 5), d(3, 520, 5), d(0, 380, 5), d(3, 1500, 5), d(0, 1600, 5), d(0, 700, undefined)],
  truot: [t(0, 700, 4, 0), t(1, 950, 28, 7), t(0, 500, 40, 3), t(1, 950, 54, 7), t(0, 170, 54, 0, false, 'vun'), t(2, 170, 54, 0), t(0, 170, 54, 0), t(2, 170, 54, 0), t(0, 170, 54, 0), t(2, 170, 54, 0), t(0, 900, 54, 0), t(1, 950, 30, -7, true), t(0, 500, 18, -3), t(1, 950, 4, -7, true), t(0, 1300, 4, 0)],
  cacao: [{ dang: 'ngoi', khung: 0, ms: 1500, x: 28, nghieng: -2.5, truot: 900 }, { dang: 'ngoi', khung: 0, ms: 1500, x: 28, nghieng: 2.5, truot: 900 }, { dang: 'ngoi', khung: 0, ms: 1300, x: 28, nghieng: 0, truot: 700 }, { dang: 'ngoi', khung: 1, ms: 1200, x: 28, nghieng: 0 }, { dang: 'ngoi', khung: 0, ms: 2200, x: 28, nghieng: 0 }],
  hung: [{ dang: 'hungTuyet', khung: 0, ms: 2300, x: 28, vat: 'bong' }, { dang: 'hungTuyet', khung: 0, ms: 800, x: 28 }, { dang: 'hungTuyet', khung: 1, ms: 950, x: 28, nghieng: -4, truot: 700 }, { dang: 'hungTuyet', khung: 2, ms: 620, x: 28, nghieng: 5, truot: 90, vat: 'vun' }, { dang: 'hungTuyet', khung: 3, ms: 2000, x: 28, nghieng: 0, truot: 300 }],
};
/** Sang một trò khác, không lặp trò vừa chơi. */
export const doiTro = (c: Tro, r = Math.random()): Tro => { const k = DS_TRO.filter((x) => x !== c); return k[Math.min(k.length - 1, Math.floor(r * k.length))]; };
