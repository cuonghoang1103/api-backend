/** Bài kiểm tra nói tiếng Anh A2, B1, B2: kiểu dữ liệu và luật tự chấm. Phần thuần, mọi thứ chạy trên máy người học. Nội dung ở ./bai. */
export type CapNoi = 'A2' | 'B1' | 'B2';
export const CAC_CAP: readonly CapNoi[] = ['A2', 'B1', 'B2'];
export type PhanNoi = 'khoiDong' | 'taKe' | 'tinhHuong' | 'yKien';
export const CAC_PHAN: readonly PhanNoi[] = ['khoiDong', 'taKe', 'tinhHuong', 'yKien'];
export interface CapCau { en: string; vi: string }

export interface CauKiemTra {
  id: string;
  phan: PhanNoi;
  /** Giây chuẩn bị trước khi nói; 0 = nói ngay. */
  giayChuanBi: number;
  giayNoi: number;
  hoi: string;
  nghia: string;
  /** Tình huống: người học đang ở đâu, phải làm gì. */
  boiCanh?: string;
  /** Thẻ gợi ý của phần tả hoặc kể. */
  goiY?: CapCau[];
  /** Ba ý cần có, để tích khi nghe lại. */
  y: string[];
  mau: CapCau[];
  cum: CapCau[];
  loi: { tranh: string; nen: string; vi: string }[];
}
export interface TieuChi { ma: string; ten: string; /** mô tả mức 0, 1, 2 */ muc: string[]; /** cách luyện khi điểm thấp */ luyen: string }
export interface BaiKiemTra { cap: CapNoi; moTa: string; cau: CauKiemTra[]; tuCham: TieuChi[]; chuaDat: { href: string; ten: string }; dat: { href: string; ten: string } }

export const DIEM_TOI_DA = 12;
export type XepLoai = 'sang' | 'luyen' | 'quayLai';
export interface KetQuaTuCham { tong: number; loai: XepLoai; /** hai tiêu chí nên luyện trước; bỏ tiêu chí đã đủ điểm */ luyen: TieuChi[] }

/** Chấm đủ mọi tiêu chí mới có kết quả. Điểm không ở tiêu chí nào bằng 0 thì mới được coi là sẵn sàng sang mức sau. */
export function xepLoai(bai: Pick<BaiKiemTra, 'tuCham'>, diem: Record<string, number | undefined>): KetQuaTuCham | null {
  const ds = bai.tuCham.map((t) => diem[t.ma]);
  if (ds.some((x) => x === undefined)) return null;
  const tong = ds.reduce<number>((a, b) => a + b!, 0);
  const luyen = bai.tuCham.filter((t) => diem[t.ma]! < 2).sort((a, b) => diem[a.ma]! - diem[b.ma]!).slice(0, 2);
  return { tong, luyen, loai: tong < 6 ? 'quayLai' : tong >= 9 && !ds.includes(0) ? 'sang' : 'luyen' };
}

/** Điểm tự chấm lần trước, lưu trên máy. Kho hỏng hay bị chặn thì coi như chưa có. */
export interface LanTruoc { tong: number; luc: number }
const KHOA = 'ctl:kiem-tra-noi';
type Kho = Pick<Storage, 'getItem' | 'setItem'>;
export function docLanTruoc(kho: Kho | null): Partial<Record<CapNoi, LanTruoc>> {
  try {
    const d = JSON.parse(kho?.getItem(KHOA) ?? '{}') as Record<string, LanTruoc | undefined>;
    return Object.fromEntries(CAC_CAP.flatMap((c) => { const x = d?.[c]; return x && Number.isInteger(x.tong) && x.tong >= 0 && x.tong <= DIEM_TOI_DA && Number.isFinite(x.luc) ? [[c, { tong: x.tong, luc: x.luc }]] : []; }));
  } catch { return {}; }
}
export function ghiLanTruoc(kho: Kho | null, cap: CapNoi, x: LanTruoc): void {
  try { kho?.setItem(KHOA, JSON.stringify({ ...docLanTruoc(kho), [cap]: x })); } catch { /* máy chặn lưu, bài vẫn chấm được */ }
}
