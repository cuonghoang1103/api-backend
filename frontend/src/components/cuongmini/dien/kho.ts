/** Kho động tác: chỉ tải tệp nào được gọi tới. Thêm động tác = thêm một tệp JSON trong dongTac/ và một dòng ở đây. */
import type { DongTac } from './kieu';
import { chuanBi, type DongTacSo } from './mayDien';

const TAI = {
  tho: () => import('./dongTac/tho.json'), chao: () => import('./dongTac/chao.json'), hoi: () => import('./dongTac/hoi.json'), langNghe: () => import('./dongTac/langNghe.json'), dangNghi: () => import('./dongTac/dangNghi.json'), noi: () => import('./dongTac/noi.json'), chiPhai: () => import('./dongTac/chiPhai.json'),
  phanKhich: () => import('./dongTac/phanKhich.json'), dung: () => import('./dongTac/dung.json'), saiXemLai: () => import('./dongTac/saiXemLai.json'), xongBai: () => import('./dongTac/xongBai.json'), loiMayChu: () => import('./dongTac/loiMayChu.json'), veGoc: () => import('./dongTac/veGoc.json'),
} as const;
export type TenDongTac = keyof typeof TAI; export const TEN_DONG_TAC = Object.keys(TAI) as TenDongTac[];
const nho = new Map<TenDongTac, DongTacSo>();
export async function layDongTac(ten: TenDongTac): Promise<DongTacSo> { const co = nho.get(ten); if (co) return co; const m = (await TAI[ten]()) as unknown as { default?: DongTac } & DongTac; const s = chuanBi(m.default ?? m); nho.set(ten, s); return s; }
