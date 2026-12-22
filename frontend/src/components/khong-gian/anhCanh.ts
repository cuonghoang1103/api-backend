/** Ảnh của sáu cảnh. Mỗi cảnh chỉ tải phần của nó; ảnh nhỏ (tn_*) dùng cho bảng chọn và cho máy không có WebGL2. */
import mayThap from './anh/may0.webp';
import mayCao from './anh/may1.webp';
import nhaDen from './anh/nha_den.webp';
import nhaMat from './anh/nha_mat.webp';
import nhaTroi from './anh/nha_troi.webp';
import nuiMat from './anh/nui_mat.webp';
import nuiMau from './anh/nui_mau.webp';
import nuiSang from './anh/nui_sang.webp';
import phoDem from './anh/pho_dem.webp';
import phoNang from './anh/pho_nang.webp';
import phoTroi from './anh/pho_troi.webp';
import phoXa from './anh/pho_xa.webp';
import phongDen from './anh/phong_den.webp';
import phongMat from './anh/phong_mat.webp';
import phongTroi from './anh/phong_troi.webp';
import tauDen from './anh/tau_den.webp';
import tauMat from './anh/tau_mat.webp';
import tauTroi from './anh/tau_troi.webp';
import tnBien from './anh/tn_bien.webp';
import tnHo from './anh/tn_ho.webp';
import tnNha from './anh/tn_nha.webp';
import tnPhong from './anh/tn_phong.webp';
import tnSan from './anh/tn_san.webp';
import tnTau from './anh/tn_tau.webp';
import type { MaCanh } from '@/lib/khongGian/canhSong';

/** Next trả đối tượng { src }, Vite (app desktop) trả chuỗi. */
const duong = (x: unknown): string => (typeof x === 'string' ? x : (x as { src: string }).src);
const ANH: Record<string, string> = Object.fromEntries(Object.entries({
  may0: mayThap, may1: mayCao, nha_den: nhaDen, nha_mat: nhaMat, nha_troi: nhaTroi, nui_mat: nuiMat, nui_mau: nuiMau, nui_sang: nuiSang, pho_dem: phoDem, pho_nang: phoNang, pho_troi: phoTroi, pho_xa: phoXa,
  phong_den: phongDen, phong_mat: phongMat, phong_troi: phongTroi, tau_den: tauDen, tau_mat: tauMat, tau_troi: tauTroi,
}).map(([k, v]) => [k, duong(v)]));
export const ANH_NHO: Record<MaCanh, string> = { phong: duong(tnPhong), tau: duong(tnTau), nha: duong(tnNha), ho: duong(tnHo), san: duong(tnSan), bien: duong(tnBien) };

export async function taiAnhCanh(ten: string): Promise<ImageBitmap> {
  const r = await fetch(ANH[ten]!);
  if (!r.ok) throw new Error(`Chưa tải được ảnh cảnh (${r.status})`);
  // Mặt nạ và chiều sâu là số liệu, không phải màu ⇒ cấm trình duyệt chỉnh màu.
  return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
}
