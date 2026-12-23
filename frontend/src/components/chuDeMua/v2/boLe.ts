/** Mỗi mùa, mỗi lễ gồm những gì: thứ rơi, thứ đọng, thứ bay ngang, các trò của CuongMini. Thêm một lễ = thêm một dòng ở đây (và lịch ở lib/chuDeMua/leHoi.ts). */
import type { Le, Mua } from '@/lib/chuDeMua/logic';
import type { Day } from './dayTrangTri';
import { BANG, type Hinh } from './hinhVat';
import type { Tro } from './lichTro';
import type { Phong } from './vePhong';
import { VAT_LIEU, type VatLieu } from './veDong';

export interface Bo {
  /** 'tuyet' = bông tuyết; bảng hình = cánh hoa, lá…; null = không rơi */ roi: 'tuyet' | readonly Hinh[] | null; /** cỡ hình rơi, px */ coRoi: number;
  /** 'tuyet' · vật liệu · null = không đọng gì */ dong: 'tuyet' | VatLieu | null; /** thứ thỉnh thoảng bay ngang chỗ trống */ bay: 'xe' | 'doi' | null; /** thứ rơi đi ngược lên: bong bóng nước, chạm vào là vỡ */ len?: boolean;
  tro: readonly Tro[]; /** trò hợp với nút trợ lý: robot ít di chuyển */ troNut: readonly Tro[]; /** canvas pháo hoa, chỉ chạy mười mấy giây đầu */ canvas: 'phao' | null; /** cảnh ở đáy trang, null = chưa có */ phong: Phong | null; /** dây treo dưới thanh menu */ day: Day | null;
}
const TUYET: Bo = { roi: 'tuyet', coRoi: 0, dong: 'tuyet', bay: null, tro: ['tuyet', 'truot', 'cacao', 'hung'], troNut: [], canvas: null, phong: 'dong', day: null };
export const BO: Record<Mua, Bo> = {
  dong: TUYET,
  xuan: { roi: BANG.dao, coRoi: 15, dong: VAT_LIEU.dao, bay: null, tro: ['cayDao', 'buom', 'dieu', 'hungHoa'], troNut: ['cayDao', 'hungHoa'], canvas: null, phong: 'xuan', day: 'hoa' },
  thu: { roi: BANG.la, coRoi: 20, dong: VAT_LIEU.la, bay: null, tro: ['nhayLa', 'dongLa', 'hatDe', 'hungLa', 'tra'], troNut: ['dongLa', 'hatDe', 'hungLa', 'tra'], canvas: null, phong: 'thu', day: 'la' },
  ha: { roi: BANG.bong, coRoi: 24, dong: VAT_LIEU.cat, bay: null, len: true, tro: ['luotVan', 'thoiBong', 'kem', 'quatMat', 'veKeu'], troNut: ['kem', 'quatMat', 'veKeu'], canvas: null, phong: 'ha', day: 'coNho' },
};
export const BO_LE: Partial<Record<Le, Bo>> = {
  noel: { ...TUYET, bay: 'xe', day: 'den' },
  namMoi: { roi: BANG.giay, coRoi: 14, dong: VAT_LIEU.giay, bay: null, tro: ['demNguoc', 'phaoBong', 'banPhao', 'bongBay'], troNut: ['demNguoc', 'phaoBong', 'banPhao', 'bongBay'], canvas: 'phao', phong: 'namMoi', day: 'sao' },
  trungThu: { roi: BANG.ram, coRoi: 16, dong: VAT_LIEU.ram, bay: null, tro: ['ruocDen', 'choiTho', 'ngamTrang', 'banhTrung'], troNut: ['ngamTrang', 'banhTrung', 'choiTho'], canvas: null, phong: 'trungThu', day: 'ongSao' },
  valentine: { roi: BANG.tim, coRoi: 14, dong: VAT_LIEU.tim, bay: null, tro: ['guiTim', 'bongTim', 'boHoa', 'hungTim'], troNut: ['guiTim', 'bongTim', 'boHoa', 'hungTim'], canvas: null, phong: 'valentine', day: 'tim' },
  phuNu: { roi: BANG.hong, coRoi: 16, dong: VAT_LIEU.hong, bay: null, tro: ['tuoiHoa', 'boHoa', 'thiep', 'hungHong'], troNut: ['tuoiHoa', 'boHoa', 'thiep', 'hungHong'], canvas: null, phong: 'phuNu', day: 'hong' },
  sinhNhat: { roi: BANG.giay, coRoi: 14, dong: VAT_LIEU.giaySinhNhat, bay: null, tro: ['banhKem', 'thoiNen', 'bongBay', 'banPhao'], troNut: ['banhKem', 'thoiNen', 'bongBay', 'banPhao'], canvas: null, phong: 'sinhNhat', day: 'coNho' },
  // Quốc lễ: không có gì rơi, đọng hay bị quét; CuongMini đứng nghiêm cạnh cờ
  quocLe: { roi: null, coRoi: 0, dong: null, bay: null, tro: ['chaoCo'], troNut: ['camCo'], canvas: null, phong: 'quocLe', day: null },
  tet: { roi: BANG.tet, coRoi: 15, dong: VAT_LIEU.tet, bay: null, tro: ['liXi', 'muaLan', 'banhChung', 'cauDoi', 'cayMai'], troNut: ['liXi', 'muaLan', 'banhChung', 'cauDoi', 'cayMai'], canvas: null, phong: 'tet', day: 'longDen' },
  halloween: { roi: BANG.maQuai, coRoi: 18, dong: VAT_LIEU.maQuai, bay: 'doi', tro: ['ma', 'khacBi', 'trumKhan', 'xinKeo', 'cuoiChoi'], troNut: ['ma', 'khacBi', 'xinKeo'], canvas: null, phong: 'halloween', day: 'biNgo' },
};
export const layBo = (mua: Mua, le: Le | null): Bo => (le && BO_LE[le]) || BO[mua];
