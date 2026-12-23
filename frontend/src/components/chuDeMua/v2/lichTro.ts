/** Kịch bản bốn trò của CuongMini. Thuần dữ liệu, có test. Khung cảnh rộng 108 px, robot rộng 52 px; `x` = mép trái robot. */
export type Tro = 'tuyet' | 'truot' | 'cacao' | 'hung';
export const DS_TRO: readonly Tro[] = ['tuyet', 'truot', 'cacao', 'hung'];
export interface Buoc { dang: 'dapTuyet' | 'truot' | 'ngoi' | 'hungTuyet'; khung: number; ms: number; x: number; lat?: boolean; /** ms trượt tới x */ truot?: number; /** ms đổi dáng */ chuyen?: number; /** người tuyết đắp tới đâu, bỏ trống = đang tan đi */ muc?: number; /** tâm người tuyết (px, cùng hệ với x) và cỡ 0..0,8: quả cầu lớn dần dưới tay robot */ c?: number; k?: number; vat?: 'bong' | 'vun' }
/** Chỗ người tuyết đứng khi xong. */
export const CHO_NGUOI = { c: 28, k: 0.8 } as const;
const d = (khung: number, ms: number, x: number, muc: number | undefined, c: number = CHO_NGUOI.c, k: number = CHO_NGUOI.k): Buoc => ({ dang: 'dapTuyet', khung, ms, x, muc, c, k, truot: Math.round(ms * 0.85), chuyen: Math.min(420, Math.round(ms * 0.7)) });
const t = (khung: number, ms: number, x: number, lat = false, vat?: Buoc['vat']): Buoc => ({ dang: 'truot', khung, ms, x, lat, truot: Math.min(ms, 900), chuyen: Math.min(380, Math.round(ms * 0.6)), vat });
export const BUOC: Record<Tro, readonly Buoc[]> = {
  // ngồi xổm vun · lăn quả cầu bằng hai tay, càng lăn càng to · vun quả thứ hai · bê lên · nhón chân đặt đầu · đội mũ, gắn mũi · lùi lại ngắm
  tuyet: [d(0, 700, 42, 1, 49, 0.24), d(1, 480, 42, 1, 49, 0.3), d(0, 480, 42, 1, 49, 0.36), d(1, 480, 42, 1, 48, 0.42), d(2, 640, 40, 1, 41, 0.5), d(3, 560, 37, 1, 37, 0.58), d(2, 560, 34, 1, 32.5, 0.68), d(3, 700, 31, 1), d(0, 700, 42, 1), d(4, 700, 42, 1), d(4, 520, 35, 1), d(5, 760, 31, 1), d(6, 620, 31, 2), d(6, 620, 32, 3), d(6, 620, 31, 4), d(7, 900, 42, 5), d(7, 2400, 42, 5), d(7, 700, 42, undefined)],
  truot: [t(0, 700, 4), t(1, 950, 28), t(0, 500, 40), t(1, 950, 54), t(3, 420, 54, false, 'vun'), t(2, 200, 54), t(0, 200, 54), t(2, 200, 54), t(0, 200, 54), t(2, 200, 54), t(0, 900, 54), t(1, 950, 30, true), t(0, 500, 18, true), t(1, 950, 4, true), t(0, 1300, 4)],
  cacao: [{ dang: 'ngoi', khung: 0, ms: 2600, x: 28 }, { dang: 'ngoi', khung: 1, ms: 1500, x: 28, chuyen: 520 }, { dang: 'ngoi', khung: 0, ms: 1700, x: 28, chuyen: 420 }, { dang: 'ngoi', khung: 1, ms: 1300, x: 28, chuyen: 520 }, { dang: 'ngoi', khung: 0, ms: 2200, x: 28, chuyen: 420 }],
  hung: [{ dang: 'hungTuyet', khung: 0, ms: 2300, x: 28, vat: 'bong' }, { dang: 'hungTuyet', khung: 0, ms: 700, x: 28 }, { dang: 'hungTuyet', khung: 1, ms: 1000, x: 28, chuyen: 600 }, { dang: 'hungTuyet', khung: 2, ms: 620, x: 28, chuyen: 110, vat: 'vun' }, { dang: 'hungTuyet', khung: 3, ms: 2000, x: 28, chuyen: 420 }],
};
/** Sang một trò khác, không lặp trò vừa chơi. */
export const doiTro = (c: Tro, r = Math.random()): Tro => { const k = DS_TRO.filter((x) => x !== c); return k[Math.min(k.length - 1, Math.floor(r * k.length))]; };
