/** Mỗi mùa, mỗi lễ gồm những gì: thứ rơi, thứ đọng, thứ bay ngang, các trò của CuongMini. Thêm một lễ = thêm một dòng ở đây (và lịch ở lib/chuDeMua/leHoi.ts). */
import type { Le, Mua } from '@/lib/chuDeMua/logic';
import { BANG, type Hinh } from './hinhVat';
import type { Tro } from './lichTro';
import type { Phong } from './vePhong';
import { VAT_LIEU, type VatLieu } from './veDong';

export interface Bo {
  /** 'tuyet' = bông tuyết; bảng hình = cánh hoa, lá…; null = không rơi */ roi: 'tuyet' | readonly Hinh[] | null; /** cỡ hình rơi, px */ coRoi: number;
  /** 'tuyet' · vật liệu · null = không đọng gì */ dong: 'tuyet' | VatLieu | null; /** thứ thỉnh thoảng bay ngang chỗ trống */ bay: 'xe' | 'doi' | null;
  tro: readonly Tro[]; /** canvas chung: đốm nắng, pháo hoa */ canvas: 'nang' | 'phao' | null; /** cảnh ở đáy trang, null = chưa có */ phong: Phong | null;
}
const TUYET: Bo = { roi: 'tuyet', coRoi: 0, dong: 'tuyet', bay: null, tro: ['tuyet', 'truot', 'cacao', 'hung'], canvas: null, phong: 'dong' };
export const BO: Record<Mua, Bo> = {
  dong: TUYET,
  xuan: { roi: BANG.dao, coRoi: 15, dong: VAT_LIEU.dao, bay: null, tro: ['cayDao', 'buom', 'dieu', 'hungHoa'], canvas: null, phong: 'xuan' },
  thu: { roi: BANG.la, coRoi: 20, dong: VAT_LIEU.la, bay: null, tro: ['nhayLa', 'dongLa', 'hatDe', 'hungLa', 'tra'], canvas: null, phong: 'thu' },
  ha: { roi: null, coRoi: 0, dong: null, bay: null, tro: ['cacao'], canvas: 'nang', phong: null },
};
export const BO_LE: Partial<Record<Le, Bo>> = {
  noel: { ...TUYET, bay: 'xe' }, namMoi: { ...TUYET, canvas: 'phao' },
  tet: { roi: BANG.tet, coRoi: 15, dong: VAT_LIEU.tet, bay: null, tro: ['liXi', 'muaLan', 'banhChung', 'cauDoi', 'cayMai'], canvas: null, phong: 'tet' },
  halloween: { roi: BANG.maQuai, coRoi: 18, dong: VAT_LIEU.maQuai, bay: 'doi', tro: ['ma', 'khacBi', 'trumKhan', 'xinKeo', 'cuoiChoi'], canvas: null, phong: 'halloween' },
};
export const layBo = (mua: Mua, le: Le | null): Bo => (le && BO_LE[le]) || BO[mua];
