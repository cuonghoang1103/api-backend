/** 🧰 Bộ công cụ, phần THUẦN (kiểu dữ liệu + phép tính, không gọi mạng, không React). Test: boCongCu.test.ts. */
export interface HaiNgu { vi: string; en: string }
export type HeDieuHanh = 'windows' | 'macos' | 'linux';
export type MucDung = 'ngay' | 'toi' | 'nangcao';
export interface VideoTep { url: string; giay?: number; poster?: string }
/** Chuỗi người học phải chép (chuỗi kết nối…). */
export interface OChep { nhan: HaiNgu; giaTri: string }
export interface CongCu {
  id: string; ten: string; nhom: string; loai: 'giao-dien' | 'terminal' | 'nen' | 'online'; lam: HaiNgu;
  tai: Partial<Record<HeDieuHanh | 'chung', string>>; lenhCai?: Partial<Record<HeDieuHanh, string>>;
  phienBan?: string; ngayKiem: string; taiMB?: number;
  giayPhep: HaiNgu & { loai: 'mien-phi' | 'ma-nguon-mo' | 'co-dieu-kien' | 'co-ban-tra-phi' };
  lenhKiem?: string; kiemBangMat?: HaiNgu; yeuCau?: HaiNgu; loi?: HaiNgu[];
  lenhKiemO?: Partial<Record<HeDieuHanh, string>>; luuYO?: Partial<Record<HeDieuHanh, HaiNgu>>; /** máy không chạy được thì dùng gì thay */ thayO?: Partial<Record<HeDieuHanh, HaiNgu>>; chep?: OChep;
}
export interface BaiTomTat { id: number; slug: string; ten: string; chuong: string }
export interface CongCuCuaKhoa extends CongCu {
  muc: MucDung; phienBanKhoa: string | null; ghiChu: HaiNgu | null; sanCo?: boolean; tuyChon?: boolean; /** tuỳ chọn, trừ các máy này */ canO?: HeDieuHanh[]; /** chỉ hiện ở các máy này */ chiO?: HeDieuHanh[]; dungO: BaiTomTat | null;
  hocKy: { khoa: string; tenKhoa: string; bai?: string; tenBai?: string } | null;
}
export interface NhomVideo {
  id: string; ma: string; ten: HaiNgu; ngan: HaiNgu; congCu: string[]; viec: HaiNgu; ungDung: string; buoc: HaiNgu[]; phienHtml: string;
  khac: HaiNgu; diLam: HaiNgu; video: VideoTep | null;
}
export interface BoCongCuKhoa {
  khoa: string; ngayKiem: string; baiCaiDat: BaiTomTat | null; congCu: CongCuCuaKhoa[];
  oTruong: Array<{ truong: HaiNgu; oDay: HaiNgu }>; khongCai: Array<HaiNgu & { link?: string }>;
  /** Video chính của khoá này (đang phát ở đầu bài). null = chưa làm: bài chỉ có phần chữ. */ videoKhoa?: (VideoTep & { id: string }) | null;
  videoChung: { id: string; ten: HaiNgu; video: VideoTep | null }; nhom: NhomVideo[];
}
export interface TongBoCongCu {
  ngayKiem: string; nhom: Array<HaiNgu & { id: string }>; congCu: CongCu[];
  nghe: Array<HaiNgu & { id: string; congCu: string[]; khoa: Array<{ slug: string; ten: string }> }>;
  videoChung: { id: string; ten: HaiNgu; video: VideoTep | null }; nhomVideo: NhomVideo[];
}

/** Bài phụ "🧰 Bộ công cụ": không tính vào tiến độ (máy chủ: src/services/course/baiKhongTinh.ts). */
export const LOAI_BAI_CONG_CU = 'TOOLKIT';
export const laBaiCongCu = (b: { lessonType?: string | null } | null | undefined): boolean => b?.lessonType === LOAI_BAI_CONG_CU;
export function boBaiCongCu<S extends { lessons?: Array<{ lessonType?: string | null }> }>(ds: S[]): S[] {
  return ds.some((s) => s.lessons?.some(laBaiCongCu)) ? ds.map((s) => (s.lessons?.some(laBaiCongCu) ? { ...s, lessons: s.lessons.filter((l) => !laBaiCongCu(l)) } : s)) : ds;
}

export function doanHdh(ua: string): HeDieuHanh {
  return /Windows/i.test(ua) ? 'windows' : /Mac OS|Macintosh|iPhone|iPad/i.test(ua) ? 'macos' : /Linux|X11|CrOS/i.test(ua) && !/Android/i.test(ua) ? 'linux' : 'windows';
}

/** Công cụ có dùng trên máy này không (WSL chỉ cho Windows, Xcode chỉ cho macOS…). */
export const dungDuoc = (c: Pick<CongCu, 'tai' | 'lenhCai'>, h: HeDieuHanh): boolean => Boolean(c.tai.chung || c.tai[h] || c.lenhCai?.[h]);
/** Thứ PHẢI cài ngay trên máy này: đúng hệ điều hành, không phải thứ có sẵn, không phải phần tuỳ chọn. */
export const canCai = (ds: CongCuCuaKhoa[], h: HeDieuHanh): CongCuCuaKhoa[] => ds.filter((x) => x.muc === 'ngay' && !x.sanCo && batBuoc(x, h) && hienO(x, h) && dungDuoc(x, h));
export const batBuoc = (x: CongCuCuaKhoa, h: HeDieuHanh): boolean => !x.tuyChon || Boolean(x.canO?.includes(h));
export const hienO = (x: CongCuCuaKhoa, h: HeDieuHanh): boolean => !x.chiO || x.chiO.includes(h);
/** Lệnh có mật khẩu mẫu ⇒ phải kèm lời dặn không dùng trên máy chủ thật. */
export const coMatKhauMau = (lenh?: string): boolean => /PASSWORD=/.test(lenh ?? '');
export const linkTai = (c: Pick<CongCu, 'tai'>, h: HeDieuHanh): string | undefined => c.tai[h] ?? c.tai.chung;

/** Ước lượng: tổng tải về (chỉ cộng công cụ biết cỡ) và số phút cài. */
export function uocLuong(ds: CongCu[]): { mb: number; thieu: boolean; phut: number } {
  const mb = ds.reduce((t, c) => t + (c.taiMB ?? 0), 0);
  const phut = ds.reduce((t, c) => t + (c.loai === 'online' ? 3 : c.loai === 'terminal' ? 5 : (c.taiMB ?? 0) > 1000 ? 20 : 10), 0);
  return { mb, thieu: ds.some((c) => !c.taiMB && c.loai !== 'online'), phut: Math.round(phut / 5) * 5 };
}
export const chuDungLuong = (mb: number, en: boolean): string => (mb >= 1000 ? `${(Math.round(mb / 100) / 10).toLocaleString(en ? 'en-US' : 'vi-VN')} GB` : `${Math.round(mb / 10) * 10} MB`);
