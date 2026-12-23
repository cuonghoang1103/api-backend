/**
 * Kịch bản các trò của CuongMini. Thuần dữ liệu, có test. Khung cảnh rộng 108 px, robot rộng 52 px; `x` = mép trái robot. Mỗi trò là một dãy bước; hình đi kèm
 * mỗi trò ở canhTro.tsx; mùa nào chơi trò nào ở boLe.ts. Thêm trò = thêm một dòng ở đây và một dòng ở canhTro.tsx.
 */
export type Tro = 'tuyet' | 'truot' | 'cacao' | 'hung'
  | 'cayDao' | 'buom' | 'hungHoa' | 'dieu' | 'liXi' | 'muaLan' | 'banhChung' | 'cayMai' | 'cauDoi'
  | 'dongLa' | 'nhayLa' | 'hungLa' | 'hatDe' | 'tra' | 'khacBi' | 'ma' | 'trumKhan' | 'xinKeo' | 'cuoiChoi'
  | 'kem' | 'luotVan' | 'thoiBong' | 'quatMat' | 'veKeu' | 'ruocDen' | 'ngamTrang' | 'banhTrung' | 'choiTho' | 'phaoBong' | 'banPhao' | 'demNguoc' | 'bongBay' | 'banhKem' | 'thoiNen' | 'guiTim' | 'bongTim' | 'boHoa' | 'hungTim' | 'tuoiHoa' | 'thiep' | 'hungHong' | 'chaoCo' | 'camCo';
/** Bốn trò tuyết, dùng cho mùa đông và Noel. */
export const DS_TRO: readonly Tro[] = ['tuyet', 'truot', 'cacao', 'hung'];
/** Thứ thoáng qua trong một bước: rơi vào tay, hoặc văng ra. */
export type Vat = 'bong' | 'vun' | 'canhHoa' | 'la' | 'keo' | 'liXi' | 'hatDe' | 'vunLa' | 'vunHoa' | 'vunXu' | 'vunKeo' | 'bongNuoc' | 'vunGiay' | 'timBay' | 'timRoi' | 'hongRoi' | 'vunHong';
export interface Buoc { dang: 'dapTuyet' | 'truot' | 'ngoi' | 'hungTuyet' | 'cam'; khung: number; ms: number; x: number; /** px, âm = nhấc lên */ y?: number; /** độ */ nghieng?: number; lat?: boolean; /** ms trượt tới x */ truot?: number; /** vật đang làm tới đâu (0..5), bỏ trống = tan đi */ muc?: number; vat?: Vat }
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
  dieu: [[2, 0], [7, -4], [0, 4], [4, 0], [8, -5], [2, 0]].map(([x, g]) => ({ dang: 'cam' as const, khung: 0, ms: 1400, x, nghieng: g, truot: 1000, muc: 1 })),
  liXi: [h(0, 2200, 42, { vat: 'liXi' }), { ...d(1, 700, 1) }, { ...d(0, 600, 1) }, { ...d(3, 900, 2, 'vunXu') }, d(0, 500, 3), d(3, 1600, 3), d(0, 1500, 3), d(0, 700, undefined)],
  // đầu lân trùm lên robot: lắc trái, lắc phải, nhún, chớp mắt
  muaLan: [[14, 0, -7], [30, -5, 6], [46, 0, 7], [30, -5, -6], [14, 0, -7], [28, 0, 0], [28, -7, 0], [28, 0, 0], [28, -7, 0], [28, 0, 0]].map(([x, y, g], i) => ({ dang: 'truot' as const, khung: i % 2, ms: i < 5 ? 640 : 380, x, y, nghieng: g, truot: i < 5 ? 520 : 240, muc: i % 5 === 4 ? 1 : 0 })),
  nhayLa: [{ ...d(0, 900, 5), x: 56 }, { ...d(1, 500, 5), x: 56 }, { ...t(0, 420, 40, -10, true), y: -9, muc: 5, truot: 380 }, { ...t(0, 260, 8, 0, true), y: 24, muc: 4, truot: 220, vat: 'vunLa' }, { ...h(0, 1300, 8), y: 26, muc: 3 }, { ...d(3, 1100, 2, 'vunLa'), x: 8, y: 1, truot: 200 }, { ...h(0, 500, 8), y: 3, muc: 2 }, { ...d(3, 1300, 2), x: 8, y: 1 }, { ...t(0, 800, 50, 5), muc: 2, truot: 700 }, { ...d(0, 900, 2), x: 50 }, { ...d(0, 700, undefined), x: 50 }],
  // robot mải nhìn hướng khác, ma chui ra doạ, robot giật bắn rồi cả hai cùng cười
  ma: [h(0, 1600, 50, { muc: 0 }), h(0, 900, 50, { muc: 1 }), h(2, 300, 54, { muc: 2, y: -8, truot: 120 }), h(2, 700, 54, { muc: 2, y: 0, truot: 160 }), h(3, 1500, 54, { muc: 3, truot: 200 }), { ...d(3, 1900, 3), x: 50 }, { ...d(0, 900, 4), x: 50 }, { ...d(0, 600, undefined), x: 50 }],
  // trùm khăn đi doạ người, gặp quả bí sáng đèn thì tự sợ
  trumKhan: [{ ...t(0, 900, 6, -4), muc: 0 }, { ...t(1, 900, 26, 5), muc: 0 }, { ...t(0, 900, 40, 0), muc: 1 }, { ...t(0, 700, 40, 0), y: -6, muc: 1, truot: 180 }, { ...t(0, 900, 40, 0), muc: 0 }, h(2, 340, 54, { muc: 2, y: -9, truot: 120 }), h(2, 800, 54, { muc: 2, truot: 160 }), h(3, 1500, 54, { muc: 3 }), { ...d(3, 1500, 3), x: 50 }, { ...d(0, 600, undefined), x: 50 }],
  cuoiChoi: [[2, -7, -5, 0], [28, -12, -7, 0], [52, -7, 4, 0], [52, -9, 0, 0], [28, -12, 7, 1], [4, -7, -4, 1], [4, -9, 0, 1], [28, -10, 0, 0]].map(([x, y, g, l]) => ({ dang: 'truot' as const, khung: 0, ms: 1000, x, y, nghieng: g, lat: !!l, truot: 950, muc: 0 })),
  // ── Hạ
  kem: [0, 0, 1, 1, 2, 2, 3].map((m, i) => ({ dang: 'cam' as const, khung: 1, ms: i === 6 ? 2200 : 900, x: 28, nghieng: i % 2 ? 4 : -2, truot: 600, muc: m })),
  luotVan: [[4, 0, 6], [22, -7, -6], [44, -1, 7], [54, -6, -5], [36, 0, 6], [18, -7, -6], [4, -1, 4], [28, -5, 0]].map(([x, y, g], i) => ({ dang: 'truot' as const, khung: i % 2, ms: 1000, x, y: y - 5, nghieng: g, lat: i > 3 && i < 7, truot: 950, muc: 0 })),
  thoiBong: [0, 1, 2, 3, 4, 5].map((i) => ({ dang: 'cam' as const, khung: 1, ms: i % 2 ? 1700 : 900, x: 6, nghieng: i % 2 ? 3 : -2, truot: 500, muc: 0, vat: (i % 2 ? 'bongNuoc' : undefined) as Vat | undefined })),
  quatMat: [[-3, 0], [3, 0], [-3, 0], [3, 1], [0, 0]].map(([g, k]) => ({ dang: 'ngoi' as const, khung: k, ms: 1500, x: 48, nghieng: g, truot: 1000, muc: 0 })),
  veKeu: [h(0, 1700, 50, { muc: 0 }), h(2, 320, 54, { muc: 1, y: -8, truot: 120 }), h(2, 800, 54, { muc: 1, truot: 160 }), h(3, 1500, 54, { muc: 1 }), { ...d(3, 1600, 0), x: 50 }, { ...d(0, 1200, 0), x: 50 }, { ...d(0, 700, undefined), x: 50 }],
  // ── Trung thu
  ruocDen: [[0, -3, 0], [18, 3, 0], [34, -3, 0], [50, 2, 0], [50, 0, 1], [32, 3, 1], [16, -3, 1], [2, 2, 1], [2, 0, 0]].map(([x, g, l]) => ({ dang: 'cam' as const, khung: 0, ms: 1000, x, nghieng: g, lat: !!l, truot: x === 50 && !g ? 180 : 950, muc: 0 })),
  ngamTrang: [0, 0, 1, 1, 1].map((m, i) => ({ dang: 'ngoi' as const, khung: i === 3 ? 1 : 0, ms: 2000, x: 50, nghieng: [-2, 2, -2, 0, 2][i], truot: 1200, muc: m })),
  banhTrung: lam(2200),
  choiTho: [{ ...d(0, 900, 0), x: 50 }, { ...d(3, 900, 1), x: 50 }, h(0, 900, 44, { muc: 2, truot: 600 }), { ...d(3, 900, 3), x: 44 }, { ...d(0, 900, 4), x: 50, truot: 600 }, { ...d(3, 1700, 5), x: 50 }, { ...d(0, 700, undefined), x: 50 }],
  // ── Năm mới, sinh nhật
  phaoBong: [[28, -4], [36, 4], [24, -4], [32, 4], [28, 0]].map(([x, g]) => ({ dang: 'cam' as const, khung: 0, ms: 1300, x, nghieng: g, truot: 1100, muc: 0 })),
  banPhao: [d(0, 1100, 0), d(1, 700, 0), d(3, 900, 1, 'vunGiay'), d(0, 500, 1), d(3, 1500, 1, 'vunGiay'), d(0, 900, 0), d(0, 700, undefined)],
  demNguoc: [d(0, 1000, 0), d(1, 1000, 1), d(0, 1000, 2), d(3, 900, 3, 'vunGiay'), d(0, 420, 3), d(3, 1800, 3, 'vunGiay'), d(0, 900, 3), d(0, 700, undefined)],
  bongBay: [[28, 0, 0], [28, -5, -5], [34, -9, 5], [24, -10, -5], [30, -6, 4], [28, 0, 0]].map(([x, y, g]) => ({ dang: 'cam' as const, khung: 0, ms: 1500, x, y, nghieng: g, truot: 1400, muc: 0 })),
  banhKem: lam(1800),
  thoiNen: [d(0, 1300, 0), h(1, 900, 40, { muc: 0, nghieng: 5, truot: 500 }), h(1, 700, 34, { muc: 1, nghieng: -8, truot: 200 }), d(3, 1700, 1, 'vunGiay'), d(0, 1300, 1), d(0, 700, undefined)],
  // ── Valentine, Ngày Phụ nữ
  guiTim: [d(0, 1000, 0), d(1, 700, 0), d(3, 1500, 1, 'timBay'), d(0, 700, 1), d(3, 1700, 1, 'timBay'), d(0, 900, 0), d(0, 700, undefined)],
  bongTim: [[28, 0, 0], [28, -5, -5], [34, -9, 5], [24, -10, -5], [30, -6, 4], [28, 0, 0]].map(([x, y, g]) => ({ dang: 'cam' as const, khung: 0, ms: 1500, x, y, nghieng: g, truot: 1400, muc: 0 })),
  boHoa: lam(2400), hungTim: [h(0, 2300, 28, { vat: 'timRoi' }), { ...d(3, 1300, undefined), x: 28 }, h(0, 2300, 34, { vat: 'timRoi', truot: 500 }), { ...d(3, 1700, undefined), x: 34 }],
  tuoiHoa: [0, 1, 2, 3, 4, 5].flatMap((m) => [{ dang: 'cam' as const, khung: 1, ms: 700, x: 48, nghieng: -9, truot: 400, muc: m }, { dang: 'cam' as const, khung: 1, ms: 700, x: 48, nghieng: 0, truot: 400, muc: m }] as Buoc[]).concat([{ ...d(3, 1900, 5), x: 48 }, { ...d(0, 700, undefined), x: 48 }]),
  thiep: lam(2200), hungHong: hung('hongRoi', 'vunHong'),
  // Quốc lễ: đứng nghiêm cạnh cờ, không trò nào khác
  camCo: [{ dang: 'cam', khung: 0, ms: 14_000, x: 28, muc: 0 }],
  chaoCo: [{ dang: 'dapTuyet', khung: 0, ms: 60_000, x: 50, muc: 0 }],
};
/** Sang một trò khác, không lặp trò vừa chơi. */
export const doiTro = (c: Tro, ds: readonly Tro[] = DS_TRO, r = Math.random()): Tro => { const k = ds.filter((x) => x !== c); return k.length ? k[Math.min(k.length - 1, Math.floor(r * k.length))] : c; };
