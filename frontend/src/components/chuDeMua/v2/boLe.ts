/** Mỗi mùa, mỗi lễ gồm những gì: thứ rơi, thứ đọng, thứ bay ngang, các trò của CuongMini. Thêm một lễ = thêm một dòng ở đây (và lịch ở lib/chuDeMua/leHoi.ts). */
import type { Le, Mua } from '@/lib/chuDeMua/logic';
import type { Day } from './dayTrangTri';
import { BANG, type Hinh } from './hinhVat';
import type { Tro } from './lichTro';
import type { Phong } from './vePhong';
import { VAT_LIEU, type VatLieu } from './veDong';

export interface Bo {
  /** 'tuyet' = bông tuyết; bảng hình = cánh hoa, lá…; null = không rơi */ roi: 'tuyet' | readonly Hinh[] | null; /** cỡ hình rơi, px */ coRoi: number;
  /** 'tuyet' · vật liệu · null = không đọng gì */ dong: 'tuyet' | VatLieu | null; /** thứ thỉnh thoảng bay ngang chỗ trống */ bay: 'xe' | 'doi' | null;
  tro: readonly Tro[]; /** trò hợp với nút trợ lý: robot ít di chuyển */ troNut: readonly Tro[]; /** canvas chung: đốm nắng, pháo hoa */ canvas: 'nang' | 'phao' | null; /** cảnh ở đáy trang, null = chưa có */ phong: Phong | null; /** dây treo dưới thanh menu */ day: Day | null;
}
const TUYET: Bo = { roi: 'tuyet', coRoi: 0, dong: 'tuyet', bay: null, tro: ['tuyet', 'truot', 'cacao', 'hung'], troNut: [], canvas: null, phong: 'dong', day: null };
export const BO: Record<Mua, Bo> = {
  dong: TUYET,
  xuan: { roi: BANG.dao, coRoi: 15, dong: VAT_LIEU.dao, bay: null, tro: ['cayDao', 'buom', 'dieu', 'hungHoa'], troNut: ['cayDao', 'hungHoa'], canvas: null, phong: 'xuan', day: 'hoa' },
  thu: { roi: BANG.la, coRoi: 20, dong: VAT_LIEU.la, bay: null, tro: ['nhayLa', 'dongLa', 'hatDe', 'hungLa', 'tra'], troNut: ['dongLa', 'hatDe', 'hungLa', 'tra'], canvas: null, phong: 'thu', day: 'la' },
  ha: { roi: null, coRoi: 0, dong: null, bay: null, tro: ['cacao'], troNut: ['cacao'], canvas: 'nang', phong: null, day: null },
};
export const BO_LE: Partial<Record<Le, Bo>> = {
  noel: { ...TUYET, bay: 'xe', day: 'den' }, namMoi: { ...TUYET, canvas: 'phao' },
  tet: { roi: BANG.tet, coRoi: 15, dong: VAT_LIEU.tet, bay: null, tro: ['liXi', 'muaLan', 'banhChung', 'cauDoi', 'cayMai'], troNut: ['liXi', 'muaLan', 'banhChung', 'cauDoi', 'cayMai'], canvas: null, phong: 'tet', day: 'longDen' },
  halloween: { roi: BANG.maQuai, coRoi: 18, dong: VAT_LIEU.maQuai, bay: 'doi', tro: ['ma', 'khacBi', 'trumKhan', 'xinKeo', 'cuoiChoi'], troNut: ['ma', 'khacBi', 'xinKeo'], canvas: null, phong: 'halloween', day: 'biNgo' },
};
export const layBo = (mua: Mua, le: Le | null): Bo => (le && BO_LE[le]) || BO[mua];
