/**
 * Kịch bản các trò của CuongMini. Thuần dữ liệu, có test. Khung cảnh rộng 108 px, robot rộng 52 px; `x` = mép trái robot. Mỗi trò là một dãy bước; hình đi kèm
 * mỗi trò ở canhTro.tsx; mùa nào chơi trò nào ở boLe.ts. Thêm trò = thêm một dòng ở đây và một dòng ở canhTro.tsx.
 */
export type Tro = 'tuyet' | 'truot' | 'cacao' | 'hung'
  | 'cayDao' | 'buom' | 'hungHoa' | 'dieu' | 'liXi' | 'muaLan' | 'banhChung' | 'cayMai' | 'cauDoi'
  | 'dongLa' | 'nhayLa' | 'hungLa' | 'hatDe' | 'tra' | 'khacBi' | 'ma' | 'trumKhan' | 'xinKeo' | 'cuoiChoi';
/** Bốn trò tuyết, dùng cho mùa đông và Noel. */
export const DS_TRO: readonly Tro[] = ['tuyet', 'truot', 'cacao', 'hung'];
/** Thứ thoáng qua trong một bước: rơi vào tay, hoặc văng ra. */
export type Vat = 'bong' | 'vun' | 'canhHoa' | 'la' | 'keo' | 'liXi' | 'hatDe' | 'vunLa' | 'vunHoa' | 'vunXu' | 'vunKeo';
export interface Buoc { dang: 'dapTuyet' | 'truot' | 'ngoi' | 'hungTuyet'; khung: number; ms: number; x: number; /** px, âm = nhấc lên */ y?: number; /** độ */ nghieng?: number; lat?: boolean; /** ms trượt tới x */ truot?: number; /** vật đang làm tới đâu (0..5), bỏ trống = tan đi */ muc?: number; vat?: Vat }
const d = (khung: number, ms: number, muc: number | undefined, vat?: Vat): Buoc => ({ dang: 'dapTuyet', khung, ms, x: 42, muc, vat });
const t = (khung: number, ms: number, x: number, nghieng: number, lat = false, vat?: Vat): Buoc => ({ dang: 'truot', khung, ms, x, nghieng, lat, truot: Math.min(ms, 900), vat });
const h = (khung: number, ms: number, x: number, them: Partial<Buoc> = {}): Buoc => ({ dang: 'hungTuyet', khung, ms, x, ...them });
/** Hì hục làm một vật từ 0 tới 5 rồi giơ tay khoe. */
const lam = (nghi = 1600): readonly Buoc[] => [d(0, 420, 0), d(1, 420, 0), d(0, 420, 0), d(1, 420, 1), d(0, 420, 1), d(1, 420, 1), d(0, 700, 1), d(1, 800, 2), d(0, 600, 2), d(1, 900, 3), d(0, 700, 3), d(1, 900, 4), d(3, 520, 5), d(0, 380, 5), d(3, 520, 5), d(0, 380, 5), d(3, 1500, 5), d(0, nghi, 5), d(0, 700, undefined)];
const hung = (roi: Vat, vang: Vat): readonly Buoc[] => [h(0, 2300, 28, { vat: roi }), h(0, 800, 28), h(1, 950, 28, { nghieng: -4, truot: 700 }), h(2, 620, 28, { nghieng: 5, truot: 90, vat: vang }), h(3, 2000, 28, { nghieng: 0, truot: 300 })];
const uong: readonly Buoc[] = [{ dang: 'ngoi', khung: 0, ms: 1500, x: 28, nghieng: -2.5, truot: 900 }, { dang: 'ngoi', khung: 0, ms: 1500, x: 28, nghieng: 2.5, truot: 900 }, { dang: 'ngoi', khung: 0, ms: 1300, x: 28, nghieng: 0, truot: 700 }, { dang: 'ngoi', khung: 1, ms: 1200, x: 28, nghieng: 0 }, { dang: 'ngoi', khung: 0, ms: 2200, x: 28, nghieng: 0 }];
/** Hứng từng thứ một cho đầy giỏ. */
const nhat = (roi: Vat): readonly Buoc[] => [0, 1, 2, 3, 4].flatMap((m) => [h(0, 1300, 42, { muc: m, vat: roi, truot: 300 }), d(1, 460, m + 1)]).concat([d(3, 1500, 5), d(0, 900, 5), d(0, 700, undefined)]);
export const BUOC: Record<Tro, readonly Buoc[]> = {
  tuyet: lam(), cayDao: lam(2600), cayMai: lam(2600), khacBi: lam(2400), banhChung: lam(1800), dongLa: lam(1200), cauDoi: lam(2400),
  truot: [t(0, 700, 4, 0), t(1, 950, 28, 7), t(0, 500, 40, 3), t(1, 950, 54, 7), t(0, 170, 54, 0, false, 'vun'), t(2, 170, 54, 0), t(0, 170, 54, 0), t(2, 170, 54, 0), t(0, 170, 54, 0), t(2, 170, 54, 0), t(0, 900, 54, 0), t(1, 950, 30, -7, true), t(0, 500, 18, -3), t(1, 950, 4, -7, true), t(0, 1300, 4, 0)],
  cacao: uong, tra: uong,
  hung: hung('bong', 'vun'), hungHoa: hung('canhHoa', 'vunHoa'), hungLa: [h(0, 2300, 28, { vat: 'la' }), d(3, 700, undefined), h(0, 2300, 20, { vat: 'la', truot: 500 }), d(3, 700, undefined), h(3, 1500, 28, { truot: 400 })].map((b) => ({ ...b, x: b.dang === 'dapTuyet' ? 28 : b.x })) as readonly Buoc[],
  hatDe: nhat('hatDe'), xinKeo: nhat('keo'),
  // rượt theo con bướm hết bên này sang bên kia, bướm đậu lên đầu
  buom: [h(0, 1300, 4, { muc: 0 }), t(0, 900, 30, 6), t(0, 900, 52, 6), h(0, 1100, 52, { muc: 1 }), t(0, 900, 28, -6, true), t(0, 900, 6, -6, true), h(0, 1000, 28, { muc: 0, truot: 800 }), { ...d(0, 1700, 2), x: 28 }, { ...d(3, 1900, 2), x: 28 }, { ...d(0, 700, undefined), x: 28 }].map((b, i) => ({ ...b, muc: b.muc ?? (i === 9 ? undefined : i < 3 ? 1 : 0) })),
  dieu: [h(0, 1500, 2, { muc: 1 }), h(0, 1300, 6, { muc: 1, nghieng: -3, truot: 900 }), h(0, 1300, 0, { muc: 1, nghieng: 3, truot: 900 }), { ...d(3, 1200, 1), x: 2 }, h(0, 1500, 6, { muc: 1, nghieng: -3, truot: 900 }), h(0, 1500, 2, { muc: 1, truot: 900 })],
  liXi: [h(0, 2200, 42, { vat: 'liXi' }), { ...d(1, 700, 1) }, { ...d(0, 600, 1) }, { ...d(3, 900, 2, 'vunXu') }, d(0, 500, 3), d(3, 1600, 3), d(0, 1500, 3), d(0, 700, undefined)],
  // đầu lân trùm lên robot: lắc trái, lắc phải, nhún, chớp mắt
  muaLan: [[14, 0, -7], [30, -5, 6], [46, 0, 7], [30, -5, -6], [14, 0, -7], [28, 0, 0], [28, -7, 0], [28, 0, 0], [28, -7, 0], [28, 0, 0]].map(([x, y, g], i) => ({ dang: 'truot' as const, khung: i % 2, ms: i < 5 ? 640 : 380, x, y, nghieng: g, truot: i < 5 ? 520 : 240, muc: i % 5 === 4 ? 1 : 0 })),
  nhayLa: [{ ...d(0, 900, 5), x: 56 }, { ...d(1, 500, 5), x: 56 }, { ...t(0, 420, 40, -10, true), y: -9, muc: 5, truot: 380 }, { ...t(0, 260, 8, 0, true), y: 24, muc: 4, truot: 220, vat: 'vunLa' }, { ...h(0, 1300, 8), y: 26, muc: 3 }, { ...d(3, 1100, 2, 'vunLa'), x: 8, y: 1, truot: 200 }, { ...h(0, 500, 8), y: 3, muc: 2 }, { ...d(3, 1300, 2), x: 8, y: 1 }, { ...t(0, 800, 50, 5), muc: 2, truot: 700 }, { ...d(0, 900, 2), x: 50 }, { ...d(0, 700, undefined), x: 50 }],
  // robot mải nhìn hướng khác, ma chui ra doạ, robot giật bắn rồi cả hai cùng cười
  ma: [h(0, 1600, 50, { muc: 0 }), h(0, 900, 50, { muc: 1 }), h(2, 300, 54, { muc: 2, y: -8, truot: 120 }), h(2, 700, 54, { muc: 2, y: 0, truot: 160 }), h(3, 1500, 54, { muc: 3, truot: 200 }), { ...d(3, 1900, 3), x: 50 }, { ...d(0, 900, 4), x: 50 }, { ...d(0, 600, undefined), x: 50 }],
  // trùm khăn đi doạ người, gặp quả bí sáng đèn thì tự sợ
  trumKhan: [{ ...t(0, 900, 6, -4), muc: 0 }, { ...t(1, 900, 26, 5), muc: 0 }, { ...t(0, 900, 40, 0), muc: 1 }, { ...t(0, 700, 40, 0), y: -6, muc: 1, truot: 180 }, { ...t(0, 900, 40, 0), muc: 0 }, h(2, 340, 54, { muc: 2, y: -9, truot: 120 }), h(2, 800, 54, { muc: 2, truot: 160 }), h(3, 1500, 54, { muc: 3 }), { ...d(3, 1500, 3), x: 50 }, { ...d(0, 600, undefined), x: 50 }],
  cuoiChoi: [[2, -7, -5, 0], [28, -12, -7, 0], [52, -7, 4, 0], [52, -9, 0, 0], [28, -12, 7, 1], [4, -7, -4, 1], [4, -9, 0, 1], [28, -10, 0, 0]].map(([x, y, g, l]) => ({ dang: 'truot' as const, khung: 0, ms: 1000, x, y, nghieng: g, lat: !!l, truot: 950, muc: 0 })),
};
/** Sang một trò khác, không lặp trò vừa chơi. */
export const doiTro = (c: Tro, ds: readonly Tro[] = DS_TRO, r = Math.random()): Tro => { const k = ds.filter((x) => x !== c); return k.length ? k[Math.min(k.length - 1, Math.floor(r * k.length))] : c; };
