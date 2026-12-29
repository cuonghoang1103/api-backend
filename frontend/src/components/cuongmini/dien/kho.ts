/** Kho động tác: chỉ tải tệp nào được gọi tới. Thêm động tác = thêm một tệp JSON trong dongTac/ và một dòng ở đây. */
import type { DongTac, NetMat } from './kieu';
import type { KhoTieng } from './tieng';
import { themVat } from './hinhDien';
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
  goCode: () => import('./dongTac/goCode.json'),
  goNhanh: () => import('./dongTac/goNhanh.json'),
  saoChayDuoc: () => import('./dongTac/saoChayDuoc.json'),
  loiDo: () => import('./dongTac/loiDo.json'),
  batBo: () => import('./dongTac/batBo.json'),
  vitCaoSu: () => import('./dongTac/vitCaoSu.json'),
  choBuild: () => import('./dongTac/choBuild.json'),
  testXanh: () => import('./dongTac/testXanh.json'),
  deploy: () => import('./dongTac/deploy.json'),
  gitCommit: () => import('./dongTac/gitCommit.json'),
  quayLung: () => import('./dongTac/quayLung.json'),
  xem: () => import('./dongTac/xem.json'),
  donDo: () => import('./dongTac/donDo.json'),
  omDo: () => import('./dongTac/omDo.json'),
  camDen: () => import('./dongTac/camDen.json'),
  chupAnh: () => import('./dongTac/chupAnh.json'),
  bongBong: () => import('./dongTac/bongBong.json'),
  ngu: () => import('./dongTac/ngu.json'),
  ngap: () => import('./dongTac/ngap.json'),
  omGoi: () => import('./dongTac/omGoi.json'),
  buon: () => import('./dongTac/buon.json'),
  lo: () => import('./dongTac/lo.json'),
  matMang: () => import('./dongTac/matMang.json'),
  nhunNhay: () => import('./dongTac/nhunNhay.json'),
  nhayMat: () => import('./dongTac/nhayMat.json'),
  tuyet: () => import('./dongTac/tuyet.json'),
  nhot: () => import('./dongTac/nhot.json'),
  giat: () => import('./dongTac/giat.json'),
  dui: () => import('./dongTac/dui.json'),
  toMo: () => import('./dongTac/toMo.json'),
  bitMat: () => import('./dongTac/bitMat.json'),
  doi: () => import('./dongTac/doi.json'),
  chong: () => import('./dongTac/chong.json'),
  ngai: () => import('./dongTac/ngai.json'),
  coVu: () => import('./dongTac/coVu.json'),
  ngacNhien: () => import('./dongTac/ngacNhien.json'),
  ruHoc: () => import('./dongTac/ruHoc.json'),
  tuoi: () => import('./dongTac/tuoi.json'),
  dapTuyet: () => import('./dongTac/dapTuyet.json'),
  truot: () => import('./dongTac/truot.json'),
  hungTuyet: () => import('./dongTac/hungTuyet.json'),
  nem: () => import('./dongTac/nem.json'),
  // Vẽ thêm 29/12/2026 cho con 2D
  thaTim: () => import('./dongTac/thaTim.json'),
  voTay: () => import('./dongTac/voTay.json'),
  nhayXoay: () => import('./dongTac/nhayXoay.json'),
  anUi: () => import('./dongTac/anUi.json'),
  gaiDau: () => import('./dongTac/gaiDau.json'),
  muaMung: () => import('./dongTac/muaMung.json'),
  vuonVai: () => import('./dongTac/vuonVai.json'),
  vayHaiTay: () => import('./dongTac/vayHaiTay.json'),
} as const;
export type TenNet = keyof typeof import('./netMat.json'); let netMat: Promise<Record<TenNet, NetMat>> | null = null;
let khoTieng: Promise<KhoTieng> | null = null; export const layTieng = (): Promise<KhoTieng> => (khoTieng ??= import('./tiengNana.json').then((m) => ((m as { default?: unknown }).default ?? m) as unknown as KhoTieng));
/** Ba mươi biểu cảm nằm chung một tệp nhỏ, tải một lần khi cần. */
export const layNet = (ten: TenNet): Promise<NetMat> => (netMat ??= import('./netMat.json').then((m) => ((m as { default?: unknown }).default ?? m) as unknown as Record<TenNet, NetMat>)).then((k) => k[ten]);
export type TenDongTac = keyof typeof TAI; export const TEN_DONG_TAC = Object.keys(TAI) as TenDongTac[];
const nho = new Map<TenDongTac, DongTacSo>();
let goiLT: Promise<void> | null = null; const taiLapTrinh = () => (goiLT ??= import('./vatLapTrinh').then((g) => themVat({ vat: g.VAT_LAP_TRINH, nam: g.NAM_LAP_TRINH, kep: g.KEP_LAP_TRINH, nguc: g.NGUC_LAP_TRINH, mau: g.MAU_LAP_TRINH })));
let goiDoi: Promise<void> | null = null; const taiDoi = () => (goiDoi ??= import('./vatDoi').then((g) => themVat({ vat: g.VAT_DOI, nam: g.NAM_DOI, kep: g.KEP_DOI, nguc: g.NGUC_DOI, mau: g.MAU_DOI })));
let goiVui: Promise<void> | null = null; const taiVui = () => (goiVui ??= import('./vatVui').then((g) => themVat({ vat: g.VAT_VUI, nam: g.NAM_VUI, kep: g.KEP_VUI, nguc: {}, mau: g.MAU_VUI })));
/** Còn trong kho nhưng không tự diễn ở đâu: chủ web chọn kiểu gõ ngực cho "đang nghĩ" (24/12/2026). */
export const CAT_KHO: readonly TenDongTac[] = ['dangNghi'];
export async function layDongTac(ten: TenDongTac): Promise<DongTacSo> { const co = nho.get(ten); if (co) return co; const m = (await TAI[ten]()) as unknown as { default?: DongTac } & DongTac; const d = m.default ?? m; if (d.goi === 'lapTrinh') await taiLapTrinh(); else if (d.goi === 'doi') await taiDoi(); else if (d.goi === 'vui') await taiVui(); const s = chuanBi(d); nho.set(ten, s); return s; }
