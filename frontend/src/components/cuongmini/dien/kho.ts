/** Kho động tác: chỉ tải tệp nào được gọi tới. Thêm động tác = thêm một tệp JSON trong dongTac/ và một dòng ở đây. */
import type { DongTac, NetMat } from './kieu';
import type { KhoTieng } from './tieng';
import { chuanBi, type DongTacSo } from './mayDien';

const TAI = {
  tho: () => import('./dongTac/tho.json'),
  chao: () => import('./dongTac/chao.json'),
  hoi: () => import('./dongTac/hoi.json'),
  langNghe: () => import('./dongTac/langNghe.json'),
  dangNghi: () => import('./dongTac/dangNghi.json'),
  goNguc: () => import('./dongTac/goNguc.json'),
  nghiRa: () => import('./dongTac/nghiRa.json'),
  noi: () => import('./dongTac/noi.json'),
  chiPhai: () => import('./dongTac/chiPhai.json'),
  phanKhich: () => import('./dongTac/phanKhich.json'),
  dung: () => import('./dongTac/dung.json'),
  saiXemLai: () => import('./dongTac/saiXemLai.json'),
  xongBai: () => import('./dongTac/xongBai.json'),
  loiMayChu: () => import('./dongTac/loiMayChu.json'),
  veGoc: () => import('./dongTac/veGoc.json'),
  di: () => import('./dongTac/di.json'),
  chay: () => import('./dongTac/chay.json'),
  diLachBach: () => import('./dongTac/diLachBach.json'),
  diBaLo: () => import('./dongTac/diBaLo.json'),
  diBaLoMotTay: () => import('./dongTac/diBaLoMotTay.json'),
  chayMayBay: () => import('./dongTac/chayMayBay.json'),
  ngoi: () => import('./dongTac/ngoi.json'),
  docSach: () => import('./dongTac/docSach.json'),
  vietBai: () => import('./dongTac/vietBai.json'),
  taiNghe: () => import('./dongTac/taiNghe.json'),
  caCao: () => import('./dongTac/caCao.json'),
  ngoiCaCao: () => import('./dongTac/ngoiCaCao.json'),
} as const;
export type TenNet = keyof typeof import('./netMat.json'); let netMat: Promise<Record<TenNet, NetMat>> | null = null;
let khoTieng: Promise<KhoTieng> | null = null; export const layTieng = (): Promise<KhoTieng> => (khoTieng ??= import('./tiengNana.json').then((m) => ((m as { default?: unknown }).default ?? m) as unknown as KhoTieng));
/** Ba mươi biểu cảm nằm chung một tệp nhỏ, tải một lần khi cần. */
export const layNet = (ten: TenNet): Promise<NetMat> => (netMat ??= import('./netMat.json').then((m) => ((m as { default?: unknown }).default ?? m) as unknown as Record<TenNet, NetMat>)).then((k) => k[ten]);
export type TenDongTac = keyof typeof TAI; export const TEN_DONG_TAC = Object.keys(TAI) as TenDongTac[];
const nho = new Map<TenDongTac, DongTacSo>();
export async function layDongTac(ten: TenDongTac): Promise<DongTacSo> { const co = nho.get(ten); if (co) return co; const m = (await TAI[ten]()) as unknown as { default?: DongTac } & DongTac; const s = chuanBi(m.default ?? m); nho.set(ten, s); return s; }
