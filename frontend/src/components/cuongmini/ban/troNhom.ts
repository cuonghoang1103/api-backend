/** Bốn trò cả nhóm. Thuần số liệu: ai đứng đâu, quay bên nào, làm gì. Hệ đơn vị như dang.ts (mỗi bạn rộng 168); `x` là mép trái. */
import { KICH_BAN, daiKichBan, type Dang, type Khung, type Vat } from '../dang';

export type TroNhom = 'dapTay' | 'nemTuyet' | 'suoiLua' | 'nhay';
export const CAC_TRO_NHOM: readonly TroNhom[] = ['dapTay', 'nemTuyet', 'suoiLua', 'nhay'];
export interface Cho { x: number; lat?: boolean; ds: readonly Khung[] }
export interface DoCanh { ten: 'sang' | 'cau' | 'lua' | 'not'; x: number; y: number; /** bay tới */ toi?: readonly [number, number]; tu: number; dai: number }
export interface Canh { rong: number; dai: number; cho: readonly Cho[]; do: readonly DoCanh[] }
const G: Dang = { ...KICH_BAN.vay[KICH_BAN.vay.length - 1].d }; const k = (ms: number, giu: number, o: Partial<Dang> = {}): Khung => ({ ms, giu, d: { ...G, ...o } }); const vui = { mat: 'cuoi' as const, mieng: 'cuoi' as const };

// ── Đập tay: hai bạn quay vào nhau, lấy đà, bàn tay gặp nhau đúng giữa, rồi lùi lại cười ──
/** Hai bàn tay phải chạm nhau: 166 = CACH + (168 - 166). */
const CACH = 164; const LAY = { q: 0.5, r: 2, tP: [128, 122] as const, mat: 'lim' as const, mieng: 'cuoi' as const };
const dap: readonly Khung[] = [k(420, 500, LAY), k(260, 160, { q: 0.4, r: -5, y: 3, s: 0.97, tP: [138, 116], mat: 'mo', mieng: 'cuoi' }), k(140, 260, { q: 0.55, r: 7, y: -7, tP: [166, 90], eP: 0.5, cT: [70, 141, 0], cP: [98, 141, 0], mat: 'cuoi', mieng: 'to' }), k(240, 160, { q: 0.4, r: -2, y: 2, tP: [140, 100], ...vui }), k(260, 160, { q: 0.4, r: -5, y: 3, s: 0.97, tP: [138, 116], mat: 'mo', mieng: 'cuoi' }), k(140, 260, { q: 0.55, r: 7, y: -7, tP: [166, 90], eP: 0.5, cT: [70, 141, 0], cP: [98, 141, 0], mat: 'cuoi', mieng: 'to' }), k(320, 1300, { q: 0.4, hr: -3, tT: [36, 124], tP: [134, 122], ...vui }), k(420, 200, {})];
const luc = (ds: readonly Khung[], i: number) => ds.slice(0, i).reduce((a, b) => a + b.ms + b.giu, 0);

// ── Ném tuyết qua lại: người ném lấy đà ra sau, vung về phía trước; người kia né hoặc trúng rồi cười ──
const cau: readonly Vat[] = [{ ten: 'cauTay', neo: 'T', x: -3, y: -15 }];
const daNem: Khung[] = [k(420, 260, { r: -10, y: 3, q: 0.35, hr: 8, lx: 2, tT: [18, 92], tP: [148, 104], cT: [64, 145, 0], cP: [108, 145, 0], mat: 'mo', vat: cau }), k(130, 90, { r: 13, y: -1, q: 0.7, hr: -5, lx: 2, tT: [138, 100], eT: 0.6, tP: [136, 132], cT: [62, 142, 18], cP: [110, 145, 0], mat: 'mo' }), k(320, 480, { r: 6, y: 2, q: 0.6, tT: [112, 134], tP: [130, 132], ...vui })];
const ne: Khung[] = [k(420, 560, { q: 0.5, hr: 4, tT: [46, 116], tP: [124, 112], mat: 'ngac' }), k(200, 0, { x: -5, y: 9, r: -6, s: 0.86, q: 0.4, tT: [50, 88], tP: [118, 86], mat: 'nheo', mieng: 'song' }), k(300, 300, { y: 2, q: 0.5, tT: [38, 122], tP: [132, 120], ...vui }), ];
const trung: Khung[] = [k(420, 560, { q: 0.5, hr: 4, tT: [46, 116], tP: [124, 112], mat: 'ngac' }), k(140, 260, { x: -7, r: -10, hr: -7, q: 0.3, tT: [26, 104], tP: [138, 100], cP: [100, 141, -12], mat: 'nheo', mieng: 'o' }), k(260, 0, { r: 2, q: 0.4, tT: [70, 124], tP: [100, 124], mat: 'cuoi', mieng: 'to' }), ];
const bang = (ds: Khung[], tong: number): Khung[] => { const t = daiKichBan(ds); const c = ds[ds.length - 1]; return [...ds.slice(0, -1), { ...c, giu: c.giu + Math.max(0, tong - t) }]; };
const LUOT = 1700; const nemA = [...bang(daNem, LUOT), ...bang(trung, LUOT), ...bang(daNem, LUOT), ...bang(ne, LUOT), k(300, 1300, { q: 0.4, hr: -4, tT: [70, 124], tP: [100, 124], mat: 'cuoi', mieng: 'to' })]; const nemB = [...bang(ne, LUOT), ...bang(daNem, LUOT), ...bang(trung, LUOT), ...bang(daNem, LUOT), k(300, 1300, { q: 0.4, hr: -4, tT: [70, 124], tP: [100, 124], mat: 'cuoi', mieng: 'to' })];
const XB = 330; const bay = (i: number, sang: boolean): DoCanh => ({ ten: 'cau', x: sang ? 140 : XB + 28, y: 92, toi: sang ? [XB + 56, 78] : [112, 78], tu: i * LUOT + 760, dai: 340 });

// ── Sưởi lửa: ngồi hai bên đống lửa, hơ tay, có người ngả nghiêng ──
const ho = (i: number): Khung[] => { const a: Partial<Dang> = { y: 7, ngoi: true, q: 0.5, lx: 1, ly: 3, r: 2, hr: 3, tT: [84, 120], tP: [128, 122], mat: 'cui', mieng: 'cuoi' }; return [k(420, 500 + i * 240, a), k(900, 700, { ...a, r: 4, hr: 5, tT: [90, 116], tP: [134, 118] }), k(800, 600, { ...a, mat: 'nham', hr: -3, tT: [80, 128], tP: [104, 128] }), k(700, 900, { ...a, tT: [88, 118], tP: [132, 120], mat: 'lim' }), k(900, 1300 - i * 240, { ...a, r: 5, hr: 9, hy: 3, mat: 'nham', tT: [72, 134], tP: [100, 134] })]; };

// ── Nhảy theo nhạc: cùng nhịp, so le trái phải ──
const nhun = (doi: 1 | -1): Khung[] => [k(260, 60, { y: 4, s: 0.94, tT: [36, 122], tP: [132, 122], ...vui }), ...[-1, 1, -1, 1, -1, 1, -1, 1].flatMap((n0) => { const n = n0 * doi; return [k(230, 0, { x: n * 6, y: -6, r: n * 7, hr: -n * 3, tT: n < 0 ? [24, 84] : [40, 126], tP: n < 0 ? [128, 126] : [144, 84], cT: [70 + n * 3, n < 0 ? 145 : 138, n * 8], cP: [98 + n * 3, n > 0 ? 145 : 138, n * 8], mat: 'cuoi', mieng: 'to' }), k(200, 30, { x: n * 2, y: 4, s: 0.94, tT: [36, 118], tP: [132, 118], ...vui })]; }), k(300, 900, { y: -2, tT: [28, 80], tP: [140, 80], mat: 'cuoi', mieng: 'to' }), k(400, 200, {})];

/** Dựng cảnh cho từng ấy bạn. Đập tay và ném tuyết luôn hai người. */
export function canhNhom(t: TroNhom, nguoi: number): Canh {
  if (t === 'dapTay') return { rong: CACH + 168, dai: daiKichBan(dap), cho: [{ x: 0, ds: dap }, { x: CACH, lat: true, ds: dap }], do: [2, 5].map((i) => ({ ten: 'sang' as const, x: 166, y: 86, tu: luc(dap, i) + 110, dai: 420 })) };
  if (t === 'nemTuyet') return { rong: XB + 168, dai: daiKichBan(nemA), cho: [{ x: 0, ds: nemA }, { x: XB, lat: true, ds: nemB }], do: [bay(0, true), bay(1, false), bay(2, true), bay(3, false)] };
  const n = Math.max(2, Math.min(4, nguoi));
  if (t === 'suoiLua') { const trai = Math.ceil(n / 2); const g = trai * 140 + 46; return { rong: g + 46 + (n - trai) * 140 + 14, dai: daiKichBan(ho(0)), cho: Array.from({ length: n }, (_, i) => (i < trai ? { x: i * 140, ds: ho(i) } : { x: g + 32 + (i - trai) * 140, lat: true, ds: ho(i) })), do: [{ ten: 'lua', x: g + 8, y: 156, tu: 0, dai: daiKichBan(ho(0)) }] }; }
  return { rong: n * 160 + 8, dai: daiKichBan(nhun(1)), cho: Array.from({ length: n }, (_, i) => ({ x: i * 160, ds: nhun(i % 2 ? -1 : 1) })), do: Array.from({ length: n }, (_, i) => ({ ten: 'not' as const, x: 84 + i * 160 + (i % 2 ? 60 : -50), y: 6, tu: 500 + i * 900, dai: 1500 })) };
}
