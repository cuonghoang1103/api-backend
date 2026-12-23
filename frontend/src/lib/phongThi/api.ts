/** API phòng thi mới (22/12/2026). Hình dạng khớp src/services/exam/{dsMon,phong,lichSu}. */
import api from '@/lib/api';

type R<T> = Promise<{ data: { data: T } }>;
export type LoaiDe = 'FE' | 'PE' | 'PT';
export type NhomMon = 'lap-trinh' | 'he-thong' | 'toan' | 'ngon-ngu' | 'chinh-tri' | 'thiet-ke' | 'kinh-doanh' | 'ky-nang';

export interface MonThi {
  ma: string; ten: string; ky: number | null; nhom: NhomMon; web: boolean; tuKhoa: string;
  /** Ảnh bìa của khoá (cùng nguồn với Academy) và đường dẫn khoá học, null khi khoá chưa mở. */
  bia: string | null; hoc: string | null;
  fe: number; pe: number; pt: number; kys: string[]; coTron: boolean;
}
/** Phần bìa của một môn. */
export type MonDau = Omit<MonThi, 'kys' | 'coTron'>;
export interface LuotThi {
  id: number; examId: number | null; cheDo: 'thi' | 'luyen' | 'cuongmini'; loai: LoaiDe; ma: string; tenMon: string; ky: string | null; nhan: string;
  luc: string; soCau: number; daLam: number; diem: number | null; thang: number; diemDat: number; dat: boolean | null;
  giay: number; hetHan: string | null; lyDo: 'DANG_LAM' | 'HET_GIO' | 'CHUA_DAP_AN' | 'CHO_CHAM' | null; duong: string;
}
export interface DeCuaMon {
  id: number; nguon: 'EXAM' | 'CODELAB'; loai: LoaiDe; ma: string | null; ky: string | null; nam: number | null; nhan: string; soCau: number | null; phut: number;
  dang: 'CHU' | 'ANH' | 'CHU_ANH'; kind: 'FE' | 'PE'; peType: string | null; coDapAn: 'DU' | 'MOT_PHAN' | 'KHONG'; thamKhao: boolean; coGiven: boolean; coMayCham: boolean;
  that: boolean; luu: boolean; peZip: boolean;
  my: { diem: number | null; thang: number; dat: boolean | null; luot: number | null; dangDo: { duong: string; daLam: number; soCau: number; cheDo: LuotThi['cheDo'] } | null } | null;
}
export interface TrangMon {
  mon: Omit<MonThi, 'kys' | 'coTron'> & { slug: string; courseId: number; diemDat: number };
  de: DeCuaMon[]; dangDo: LuotThi[];
}

export interface CauPhong {
  id: number; kind: 'MCQ' | 'CODE' | 'WRITE' | 'SPEAK'; prompt: string; imageUrl: string | null; options: { text: string }[] | null;
  selectCount: number; multiSelect: boolean; chiAnh?: boolean; coDapAn?: boolean;
  points: number; nhom?: string | null; language: string | null; starterCode: string | null; expectedOutput: string | null;
  speakingPrompts?: { text: string; imageUrl?: string }[] | null;
  /** Câu đã xem đáp án ở chế độ luyện (máy chủ gửi lại khi mở tiếp). */
  daKiem?: boolean; correctIndexes?: number[]; explanation?: string | null; baiMau?: string | null;
  /** Câu ảnh ở phòng ôn: chữ máy đọc sẵn, và bản chữ Anh Việt đã dịch (nếu có người từng dịch). */
  docMay?: string | null; banChu?: BanChu | null;
  /** Từ khoá trong đề, chỉ có ở phòng ôn. */
  tuKhoa?: TuKhoa[];
}
export interface TuKhoa { tu: string; doc: string | null; vi: string; /** Thuật ngữ của môn, không phải từ thường. */ mon: boolean; /** Câu ngắn trong chính đề có từ này. */ vd: string; nn: 'en' | 'ja' | 'zh' }
export type TuMon = TuKhoa & { n: number };
/** `prompt` và `options` cùng dạng "EN|||VI" với câu chữ. */
export interface BanChu { prompt: string; options: string[]; tu: { en: string; vi: string }[]; /** Lấy từ câu chữ có sẵn trong kho đề, không phải AI dịch. */ coSan?: boolean; tuKhoa?: TuKhoa[] }
export interface LuotPhong { id: number; cheDo: 'thi' | 'luyen' | 'cuongmini'; batDau: string; hetHan: string | null; gioMayChu: string; daoCau?: boolean }
/** `ngan` = mã môn (khoá web: loại đề), `ky` = học kỳ: hai mảnh của tên gọn trên điện thoại. */
export interface DePhong { id: number; ma: string | null; ten: string; ngan?: string; ky?: string | null; thangDiem: number; diemDat: number; given: { url: string; ten: string } | null; soDapAn?: number; thamKhao?: boolean }
export interface DuLieuPhong {
  kieu: 'FE' | 'VIET' | 'NOI' | 'CODE' | 'ZIP'; trangThai: string; duongKetQua: string; duongThoat: string;
  /** Chỉ khi kieu = ZIP. */
  tenDe?: string; ma?: string | null; ngan?: string; ky?: string | null;
  luot?: LuotPhong; de?: DePhong; cau?: CauPhong[]; traLoi?: Record<string, unknown>; co?: number[]; viTri?: number;
}
export interface KetQuaCau { dung: boolean | null; dapAn: number[]; giaiThich: string | null; chon: number[]; baiMau?: string | null; ketQuaMau?: string | null }

/** Một lượt đã hỏi CuongMini của chính mình. `hoi` null = bấm nút dựng sẵn (`mode`). */
export interface LuotHoi { id: number; mode: string; hoi: string | null; tra: string; lang: 'vi' | 'en'; luc: string }
export interface CauDaHoi { khoa: string; cauId: number; ma: string | null; prompt: string; imageUrl: string | null; dangThi: boolean; luot: LuotHoi[] }

export const phongThiApi = {
  hoiCuaLuot: (luot: number): R<Record<string, LuotHoi[]>> => api.get(`/exams/attempts/${luot}/hoi-ai`),
  daHoi: (ma?: string, truoc?: number | null): R<{ mon: { ma: string; ten: string; soCau: number }[]; conNua: boolean; moc: number | null; cau: CauDaHoi[] }> => api.get('/exams/hoi-ai', { params: { ...(ma ? { ma } : {}), ...(truoc ? { truoc } : {}) } }),
  xoaHoi: (id: number): R<{ daXoa: number }> => api.delete(`/exams/hoi-ai/${id}`),
  xoaHoiCau: (khoa: string): R<{ daXoa: number }> => api.delete(`/exams/hoi-ai/cau/${khoa}`),
  mon: (): R<MonThi[]> => api.get('/exams/subjects'),
  cuaToi: (): R<{ diem: Record<string, number>; dangDo: LuotThi[]; soLuot: number; ngayThi: Record<string, { ngay: string; loai: LoaiDe }> }> => api.get('/exams/subjects/mine'),
  datNgayThi: (b: { ma: string; ngay: string | null; loai: LoaiDe }): R<Record<string, { ngay: string; loai: LoaiDe }>> => api.put('/exams/ngay-thi', b),
  deCuaMon: (ma: string): R<TrangMon> => api.get(`/exams/subjects/${encodeURIComponent(ma)}/papers`),
  tuCuaMon: (ma: string): R<{ tu: TuMon[]; soCau: number; coTu: number }> => api.get(`/exams/subjects/${encodeURIComponent(ma)}/tu`, { timeout: 60000 }),
  tuThuoc: (): R<string[]> => api.get('/exams/tu-thuoc'),
  ghiTuThuoc: (b: { them?: string[]; bo?: string[] }): R<string[]> => api.put('/exams/tu-thuoc', b),
  lichSu: (): R<LuotThi[]> => api.get('/exams/attempts/lich-su'),
  phong: (luot: number): R<DuLieuPhong> => api.get(`/exams/attempts/${luot}/phong`),
  kiem: (luot: number, cauId: number, chon: number[]): R<KetQuaCau> => api.post(`/exams/attempts/${luot}/phong/kiem`, { cauId, chon }),
  dich: (luot: number, cauId: number): R<BanChu> => api.post(`/exams/attempts/${luot}/phong/dich`, { cauId }, { timeout: 120000 }),
  lamLai: (luot: number, cauIds: number[]): R<{ soCau: number }> => api.post(`/exams/attempts/${luot}/phong/lai`, { cauIds }),
  nop: (luot: number, b: { traLoi: Record<string, number[]>; maCode?: Record<string, string>; tinHieu?: unknown }): R<{ duong: string }> =>
    api.post(`/exams/attempts/${luot}/phong/nop`, b, { timeout: 180000 }),
  luuCauSai: (luot: number): R<{ them: number; tong: number; cauIds: number[] }> => api.post(`/exams/attempts/${luot}/luu-cau-sai`),
  anDe: (b: { id?: number; nguon?: string; an: boolean }): R<{ ids: number[]; nguon: string[] }> => api.put('/exams/admin/an', b),
};

export { loiCua } from './loi';
