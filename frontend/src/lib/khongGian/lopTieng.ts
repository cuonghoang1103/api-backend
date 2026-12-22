/** Hai mươi lớp tiếng nền: tên, nhóm, bộ sẵn. Âm thanh tổng hợp nằm ở public/tieng-nen/lop-v1.js. */
import type { MaCanh } from './canhSong';

export const MA_LOP = ['mua', 'kinh', 'ton', 'o', 'sam', 'suoi', 'bien', 'gio', 'la', 'chim', 'de', 'lua', 'quan', 'tau', 'tich', 'but', 'quat', 'trang', 'hong', 'nau'] as const;
export type MaLop = (typeof MA_LOP)[number];
export type Muc = Partial<Record<MaLop, number>>;
export type HaiTiengChu = readonly [vi: string, en: string];

export const TEN_LOP: Record<MaLop, HaiTiengChu> = {
  mua: ['Mưa', 'Rain'], kinh: ['Mưa trên kính', 'Rain on glass'], ton: ['Mưa mái tôn', 'Rain on a tin roof'], o: ['Mưa trên ô', 'Rain on an umbrella'], sam: ['Sấm', 'Thunder'], suoi: ['Suối', 'Stream'], bien: ['Sóng biển', 'Waves'],
  gio: ['Gió', 'Wind'], la: ['Lá xào xạc', 'Rustling leaves'], chim: ['Chim buổi sáng', 'Morning birds'], de: ['Dế đêm', 'Crickets'],
  lua: ['Lửa cháy', 'Fireplace'], quan: ['Quán cà phê', 'Café'], tau: ['Tàu chạy', 'Train'], tich: ['Đồng hồ tích tắc', 'Ticking clock'], but: ['Bút viết', 'Pen on paper'],
  quat: ['Quạt', 'Fan'], trang: ['Ồn trắng', 'White noise'], hong: ['Ồn hồng', 'Pink noise'], nau: ['Ồn nâu', 'Brown noise'],
};
export const NHOM: Array<{ ma: string; ten: HaiTiengChu; lop: MaLop[] }> = [
  { ma: 'nuoc', ten: ['Mưa và nước', 'Rain and water'], lop: ['mua', 'kinh', 'ton', 'o', 'sam', 'suoi', 'bien'] },
  { ma: 'thien', ten: ['Ngoài trời', 'Outdoors'], lop: ['gio', 'la', 'chim', 'de'] },
  { ma: 'nha', ten: ['Trong nhà', 'Indoors'], lop: ['lua', 'quan', 'tau', 'tich', 'but'] },
  { ma: 'deu', ten: ['Tiếng đều, che tiếng ồn', 'Steady, masks noise'], lop: ['quat', 'trang', 'hong', 'nau'] },
];
export const BO_SAN: Array<{ ma: string; ten: HaiTiengChu; muc: Muc }> = [
  { ma: 'sau', ten: ['Tập trung sâu', 'Deep focus'], muc: { nau: 0.55, mua: 0.35 } },
  { ma: 'muadem', ten: ['Mưa đêm', 'Night rain'], muc: { mua: 0.55, kinh: 0.5, sam: 0.55, gio: 0.2 } },
  { ma: 'biensom', ten: ['Bình minh ở biển', 'Sunrise by the sea'], muc: { bien: 0.7, gio: 0.25, chim: 0.2 } },
  { ma: 'rung', ten: ['Rừng sớm', 'Early forest'], muc: { chim: 0.55, la: 0.4, suoi: 0.45 } },
  { ma: 'quan', ten: ['Quán cà phê', 'Café'], muc: { quan: 0.7, mua: 0.2 } },
  { ma: 'ngu', ten: ['Ngủ', 'Sleep'], muc: { nau: 0.45, bien: 0.4, quat: 0.25 } },
];
/** Đổi cảnh thì tiếng đổi theo, trừ khi người dùng đã kéo tay. */
export const TIENG_CANH: Record<MaCanh, Muc> = { phong: { de: 0.25, tich: 0.2 }, tau: { tau: 0.55, bien: 0.2 }, nha: { lua: 0.65, gio: 0.35 }, ho: { de: 0.35, gio: 0.25, la: 0.2 }, san: { gio: 0.3, quan: 0.2 }, bien: { bien: 0.65 } };
/** Trời mưa thêm mưa hợp với chỗ ngồi. */
const MUA_CANH: Record<MaCanh, Muc> = { phong: { mua: 0.3, kinh: 0.55, sam: 0.4 }, tau: { kinh: 0.5, sam: 0.3 }, nha: { ton: 0.35, sam: 0.35 }, ho: { mua: 0.5, sam: 0.45 }, san: { mua: 0.55, sam: 0.45 }, bien: { mua: 0.45, sam: 0.5 } };
export const tiengTheo = (canh: MaCanh, tiet: string): Muc => (tiet === 'mua' ? { ...TIENG_CANH[canh], chim: 0, ...MUA_CANH[canh] } : tiet === 'tuyet' ? { ...TIENG_CANH[canh], de: 0, gio: Math.max(0.4, TIENG_CANH[canh].gio ?? 0) } : TIENG_CANH[canh]);

export const bangNhau = (a: Muc, b: Muc) => MA_LOP.every((k) => Math.abs((a[k] ?? 0) - (b[k] ?? 0)) < 0.005);
export const coTieng = (m: Muc) => MA_LOP.some((k) => (m[k] ?? 0) > 0);
/** Chỉ giữ lớp có thật, mức 0..1, làm tròn 2 số. */
export function docMuc(tho: unknown): Muc {
  const o = (tho && typeof tho === 'object' ? tho : {}) as Record<string, unknown>, ra: Muc = {};
  for (const k of MA_LOP) { const v = o[k]; if (typeof v === 'number' && v > 0 && v <= 1) ra[k] = Math.round(v * 100) / 100; }
  return ra;
}
