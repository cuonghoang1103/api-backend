/**
 * Cầu IPC main ↔ renderer: tên kênh, kiểu dữ liệu, và bộ kiểm đầu vào.
 *
 * Renderer là vùng KHÔNG tin tưởng: mọi tham số từ nó đi qua các hàm `kiem*` ở main trước khi dùng. Renderer
 * KHÔNG BAO GIỜ đưa đường dẫn tệp tuỳ ý: tệp chọn bằng hộp thoại do main mở; tệp kéo thả lấy đường dẫn bằng
 * `webUtils.getPathForFile` ngay trong preload (chỉ có với File thật từ đĩa); thư viện dùng mã mục, không dùng
 * đường dẫn.
 */
import type { CaiDat } from './caiDat';
import type { BaiNhac, NgonNgu, Nhip, TrangThaiMayChu } from './hopDong';
import { chuanHoaNhacNen } from './caiDat';
import type { DuAn } from './duAn';
import type { YeuCauJ7 } from './tepJ7';
import type { ViecHinhAi } from './hinhAi';
import type { KetQuaKhop } from './dongBo';
import type { DeXuatDung } from './deXuat';
import type { BoViral } from './viral';
import type { HocTiengAnh } from './songNgu';
import type { TuAsr } from './chamPhatAm';
import type { HienThi, LoaiChip } from './trangThai';
import type { NguoiDungThuVien } from './thuVienLoc';

import type { GoiAi, TrangThaiCongCu } from './congCu';
import type { TrangThaiMoHinh } from './moHinh';
import type { TrangThaiKho } from './kho';
import type { BrandKit } from './brand';
import type { CongThucCuaToi } from './congThuc';
import type { DoTieng, LamSachThu } from './lamSachThu';
import type { KetQuaDoAm } from './mixerDo';
import type { ChiMucSfx } from './amTuDong';
import type { ChiMucNhac } from './nhacMood';
import type { CauHinhHangDem } from './hangDem';
import type { DangBaiApi } from './dangBaiIpc';
import type { CaiDatNhacChu, LenhNhacChu, TrangThaiNhacChu } from './nhacChu';

/** Trạng thái hàng đợi dựng đêm + EX hằng ngày cho renderer. */
export interface TrangThaiHangDemIpc {
  bat: boolean;
  plist: string;
  cauHinh: CauHinhHangDem;
  dangChay: boolean;
  tienDo: string;
  lanCuoi: { luc: string; soVideo: number; soLoi: number; thuMuc: string | null; ghiChu: string } | null;
  soVideoCho: number;
  thuMuc: { vao: string; ra: string; ex: string };
  ex: { dang: boolean; buoc: string; thuMuc: string | null; sanPham: Array<{ ma: string; ten: string; tep: string[]; loi?: string }>; loi: string | null };
}
import type { DoBanXuat } from './soatBanXuat';
import type { KetQuaQuay, NguonManHinh, QuyenMay, TienDoQuay, TrangThaiQuayMay } from './quay';
import type { DinhDangTieng } from './xuatTieng';
import type { ChiMucVideo } from './hieuVideo';
import type { PhongCach } from './phongCach';

/** L3: một khung Vision của tự kiểm — hộp [x, y, w, h] chuẩn 0..1 gốc trên-trái. */
export interface KhungVisionTuKiem { mat: Array<[number, number, number, number]>; nguoi: Array<[number, number, number, number]>; noiBat: [number, number, number, number] | null }
/** L1: kết quả `hieuVideo` — `chiMuc` (còn hạn hoặc vừa lập), `dang` = đang lập (tiến độ), `anh` = contact sheet. */
export interface KetQuaHieuVideo { ok: boolean; loi?: string; chiMuc?: ChiMucVideo | null; conHan?: boolean; dang?: { phanTram: number; chiTiet?: string } | null; anh?: string | null }

/** Kết quả đồng bộ theo sóng âm của một cặp nguồn (main/dongBoNguon.ts). */
export type KetQuaDongBoNguon = KetQuaKhop & { thoiLuongA: number; thoiLuongB: number; catBot: boolean; msTinh: number };

export const KENH = {
  layTrangThai: 'ctlt:lay-trang-thai',
  capNhat: 'ctlt:cap-nhat',
  ketNoi: 'ctlt:ket-noi',
  dangXuat: 'ctlt:dang-xuat',
  moTrangWeb: 'ctlt:mo-trang-web',
  taoViecLink: 'ctlt:tao-viec-link',
  chonTep: 'ctlt:chon-tep',
  taoViecTep: 'ctlt:tao-viec-tep',
  huyViec: 'ctlt:huy-viec',
  thuLai: 'ctlt:thu-lai',
  taiTrenMay: 'ctlt:tai-tren-may',
  moThuMucViec: 'ctlt:mo-thu-muc-viec',
  thuVien: 'ctlt:thu-vien',
  moThuMucMuc: 'ctlt:mo-thu-muc-muc',
  docPhuDe: 'ctlt:doc-phu-de',
  docMocTu: 'ctlt:doc-moc-tu',
  ghiPhuDe: 'ctlt:ghi-phu-de',
  luuCaiDat: 'ctlt:luu-cai-dat',
  chonThuMucTai: 'ctlt:chon-thu-muc-tai',
  moThuMucTai: 'ctlt:mo-thu-muc-tai',
  lamMoi: 'ctlt:lam-moi',
  moTrinhPhat: 'ctlt:mo-trinh-phat',
  dsNhac: 'ctlt:ds-nhac',
  taiVe: 'ctlt:tai-ve',
  chonNhacTep: 'ctlt:chon-nhac-tep',
  // Thư viện (đợt 0.2.0)
  nguoiDung: 'ctlt:nguoi-dung',
  luuXem: 'ctlt:luu-xem',
  datDaXem: 'ctlt:dat-da-xem',
  boSuuTap: 'ctlt:bo-suu-tap',
  anhNho: 'ctlt:anh-nho',
  hienTep: 'ctlt:hien-tep',
  nhapChon: 'ctlt:nhap-chon',
  nhapTha: 'ctlt:nhap-tha',
  // Trình dựng
  docDuAn: 'ctlt:doc-du-an',
  luuDuAn: 'ctlt:luu-du-an',
  chonAnhLop: 'ctlt:chon-anh-lop',
  anhTuDuongDan: 'ctlt:anh-tu-duong-dan',
  docAnhLop: 'ctlt:doc-anh-lop',
  taoDoSau: 'ctlt:tao-do-sau',
  xuatMo: 'ctlt:xuat-mo',
  xuatStems: 'ctlt:xuat-stems',
  xuatKhung: 'ctlt:xuat-khung',
  xuatCanhGL: 'ctlt:xuat-canh-gl',
  xuatDocCanh: 'ctlt:xuat-doc-canh',
  xuatKhungCanh: 'ctlt:xuat-khung-canh',
  xuatChay: 'ctlt:xuat-chay',
  xuatHuy: 'ctlt:xuat-huy',
  xuatTienDo: 'ctlt:xuat-tien-do',
  tuLieu: 'ctlt:tu-lieu',
  tuLieuDoi: 'ctlt:tu-lieu-doi',
  kho: 'ctlt:kho',
  khoTai: 'ctlt:kho-tai',
  khoGiayPhep: 'ctlt:kho-giay-phep',
  nhip: 'ctlt:nhip',
  congCu: 'ctlt:cong-cu',
  congCuCai: 'ctlt:cong-cu-cai',
  congCuDoi: 'ctlt:cong-cu-doi',
  moHinh: 'ctlt:mo-hinh',
  moHinhTai: 'ctlt:mo-hinh-tai',
  moHinhHuy: 'ctlt:mo-hinh-huy',
  moHinhXoa: 'ctlt:mo-hinh-xoa',
  moHinhDoi: 'ctlt:mo-hinh-doi',
  tachNhac: 'ctlt:tach-nhac',
  khoangLang: 'ctlt:khoang-lang',
  tuDem: 'ctlt:tu-dem',
  lamSachDo: 'ctlt:lam-sach-do',
  lamSachNghe: 'ctlt:lam-sach-nghe',
  doAmKenh: 'ctlt:do-am-kenh',
  chiMucAmKho: 'ctlt:chi-muc-am-kho',
  khungMau: 'ctlt:khung-mau',
  giayXemKhung: 'ctlt:giay-xem-khung',
  nuongMau: 'ctlt:nuong-mau',
  tepJ7: 'ctlt:tep-j7',
  theoDoi: 'ctlt:theo-doi',
  bamLop: 'ctlt:bam-lop',
  rotoChay: 'ctlt:roto-chay',
  rotoKhung: 'ctlt:roto-khung',
  rotoXoa: 'ctlt:roto-xoa',
  bamMatNa: 'ctlt:bam-mat-na',
  // Xoá vật & tái tạo nền (main/xoaVat.ts) + dò chỗ đổi cảnh của clip (cảnh báo phạm vi mặt nạ).
  xoaVatChay: 'ctlt:xoa-vat-chay',
  xoaVatKhung: 'ctlt:xoa-vat-khung',
  xoaVatXoa: 'ctlt:xoa-vat-xoa',
  catCanhClip: 'ctlt:cat-canh-clip',
  hinhAi: 'ctlt:hinh-ai',
  troLyCo: 'ctlt:tro-ly-co',
  troLyHoi: 'ctlt:tro-ly-hoi',
  troLyHuy: 'ctlt:tro-ly-huy',
  troLySuKien: 'ctlt:tro-ly-su-kien',
  troLyGoi: 'ctlt:tro-ly-goi',
  troLyTra: 'ctlt:tro-ly-tra',
  /** Trợ lý bằng CuongMini (máy chủ, mã kết nối ctlt_) — cho máy không có Claude Code. */
  troLyMayChuCo: 'ctlt:tro-ly-may-chu-co',
  troLyMayChuHoi: 'ctlt:tro-ly-may-chu-hoi',
  /** Renderer báo trình dựng đang phục vụ công cụ (true) / thôi (false) — main biết "đang mở dự án nào". */
  troLyDangMo: 'ctlt:tro-ly-dang-mo',
  /** main → renderer: mở trình dựng của một mục (công cụ mo_du_an của Claude Code ngoài app). */
  moDung: 'ctlt:mo-dung',
  /** main → cửa sổ chính: việc nặng bị dừng vì đổi dự án (câu trung tính, CHEO). */
  baoDung: 'ctlt:bao-dung',
  mcpNgoaiTrangThai: 'ctlt:mcp-ngoai-trang-thai',
  mcpNgoaiDat: 'ctlt:mcp-ngoai-dat',
  tuDungTrangThai: 'ctlt:tu-dung-trang-thai',
  tuDungChay: 'ctlt:tu-dung-chay',
  tuDungHuy: 'ctlt:tu-dung-huy',
  tuDungDong: 'ctlt:tu-dung-dong',
  tuDungTep: 'ctlt:tu-dung-tep',
  brandDoc: 'ctlt:brand-doc',
  brandGhi: 'ctlt:brand-ghi',
  brandChonLogo: 'ctlt:brand-chon-logo',
  brandLogoVaoMuc: 'ctlt:brand-logo-vao-muc',
  brandMoThuMuc: 'ctlt:brand-mo-thu-muc',
  hangDemTrangThai: 'ctlt:hang-dem-trang-thai',
  hangDemDat: 'ctlt:hang-dem-dat',
  hangDemChayNgay: 'ctlt:hang-dem-chay-ngay',
  hangDemMo: 'ctlt:hang-dem-mo',
  exHangNgayChay: 'ctlt:ex-hang-ngay-chay',
  taoPhuDe: 'ctlt:tao-phu-de',
  khoVaoMuc: 'ctlt:kho-vao-muc',
  khoVideoVaoThuVien: 'ctlt:kho-video-vao-thu-vien',
  soatBanXuat: 'ctlt:soat-ban-xuat',
  goiDangBaiKhung: 'ctlt:goi-dang-bai-khung',
  goiDangBaiGhi: 'ctlt:goi-dang-bai-ghi',
  goiDangBaiMo: 'ctlt:goi-dang-bai-mo',
  dongBoNguon: 'ctlt:dong-bo-nguon',
  deXuatDoc: 'ctlt:de-xuat-doc',
  deXuatGhi: 'ctlt:de-xuat-ghi',
  // K6 — làm cho viral: mục con mỗi nền tảng + viral.json (main/viral.ts).
  viralTaoMuc: 'ctlt:viral-tao-muc',
  viralDoc: 'ctlt:viral-doc',
  viralGhi: 'ctlt:viral-ghi',
  // L1 — chỉ mục hiểu video (main/hieuVideo.ts).
  hieuVideo: 'ctlt:hieu-video',
  // L3 — tự kiểm: Apple Vision trên khung nền của bản nháp (main/tuKiem.ts).
  tuKiemVision: 'ctlt:tu-kiem-vision',
  // KHUNGDU — khung nháp đủ phần video (chuyển cảnh, video phủ / PiP, motion blur) cho tự kiểm + So sánh (main/khungNhap.ts).
  khungNhap: 'ctlt:khung-nhap',
  // L2 — học theo mẫu: preset phong cách (main/phongCach.ts, userData/phong-cach.json).
  phongCachHoc: 'ctlt:phong-cach-hoc',
  phongCachDoc: 'ctlt:phong-cach-doc',
  phongCachSua: 'ctlt:phong-cach-sua',
  // L4b — phiên bản theo lượt AI (main/phienBan.ts, <mục>/.phien-ban/).
  phienBanLuu: 'ctlt:phien-ban-luu',
  phienBanDs: 'ctlt:phien-ban-ds',
  phienBanDoc: 'ctlt:phien-ban-doc',
  phienBanXoa: 'ctlt:phien-ban-xoa',
  nhapDuong: 'ctlt:nhap-duong',
  // Công thức của tôi (M2) — xem main/congThuc.ts.
  congThucDoc: 'ctlt:cong-thuc-doc',
  congThucGhi: 'ctlt:cong-thuc-ghi',
  congThucXuat: 'ctlt:cong-thuc-xuat',
  congThucNhap: 'ctlt:cong-thuc-nhap',
  hocAnhDoc: 'ctlt:hoc-anh-doc',
  hocAnhGhi: 'ctlt:hoc-anh-ghi',
  hocAnhTep: 'ctlt:hoc-anh-tep',
  hocAnhAsr: 'ctlt:hoc-anh-asr',
  hocAnhAi: 'ctlt:hoc-anh-ai',
  // Máy nhắc chữ (I2) — xem main/nhacChu.ts.
  nhacChuTrangThai: 'ctlt:nhac-chu-trang-thai',
  nhacChuMo: 'ctlt:nhac-chu-mo',
  nhacChuDong: 'ctlt:nhac-chu-dong',
  nhacChuKichBan: 'ctlt:nhac-chu-kich-ban',
  nhacChuCaiDat: 'ctlt:nhac-chu-cai-dat',
  nhacChuLenh: 'ctlt:nhac-chu-lenh',
  nhacChuMoTep: 'ctlt:nhac-chu-mo-tep',
  nhacChuGanDay: 'ctlt:nhac-chu-gan-day',
  nhacChuViTri: 'ctlt:nhac-chu-vi-tri',
  nhacChuAm: 'ctlt:nhac-chu-am',
  nhacChuDoi: 'ctlt:nhac-chu-doi',
  nhacChuLenhToi: 'ctlt:nhac-chu-lenh-toi',
  nhacChuNghe: 'ctlt:nhac-chu-nghe',
  // Quay màn hình + camera + mic (I1)
  quayTrangThai: 'ctlt:quay-trang-thai',
  quayXinQuyen: 'ctlt:quay-xin-quyen',
  quayMoCaiDatQuyen: 'ctlt:quay-mo-cai-dat-quyen',
  quayNguon: 'ctlt:quay-nguon',
  quayChonNguon: 'ctlt:quay-chon-nguon',
  quayMo: 'ctlt:quay-mo',
  quayGhi: 'ctlt:quay-ghi',
  quayMoc: 'ctlt:quay-moc',
  quayXong: 'ctlt:quay-xong',
  quayHuy: 'ctlt:quay-huy',
  quayKhoiPhuc: 'ctlt:quay-khoi-phuc',
  quayPhimTat: 'ctlt:quay-phim-tat',
  quayPhim: 'ctlt:quay-phim',
  quayTienDo: 'ctlt:quay-tien-do',
  // Tự zoom theo con trỏ + xuất chỉ tiếng (I6b)
  docConTro: 'ctlt:doc-con-tro',
  dinhDangTieng: 'ctlt:dinh-dang-tieng',
} as const;

export interface TuyChonViec {
  lang: NgonNgu;
  goc: number;
  nhip: Nhip;
  nhacNen: CaiDat['nhacNen'];
  tenVideo?: string;
}

/** Bài nhạc cho renderer: `nghiThu` đã đổi sang `ctlt-media://nghe-thu/<id>` (main tải hộ — renderer không ra mạng). */
export type BaiNhacHienThi = BaiNhac;

export interface ViecHienThi {
  id: string;
  tieuDe: string;
  nguon: 'link' | 'tep';
  link: string | null;
  lang: NgonNgu;
  goc: number;
  nhip: Nhip;
  trangThai: TrangThaiMayChu;
  hienThi: HienThi;
  chip: LoaiChip;
  tao: string;
  xong: string | null;
  thoiLuong: number | null;
  coTheThuLai: boolean;
  coTheTaiTrenMay: boolean;
  /** Xong ở trạm, chưa tải về, không đang tải (tắt "tự tải về" hoặc tải về lỗi). */
  coTheTaiVe: boolean;
  /** Có thể huỷ (còn chạy) — ngược lại nút là "Xoá". */
  coTheHuy: boolean;
  daTaiVe: boolean;
  /** Mã mục thư viện (khi đã tải về) để mở trình phát. */
  mucThuVien: string | null;
}

export interface TrangThaiApp {
  daKetNoi: boolean;
  /** Mã lưu được vào kho khoá hệ điều hành không (Linux thiếu libsecret ⇒ false: mở lại app phải dán lại). */
  luuMaDuoc: boolean;
  mock: boolean;
  phienBan: string;
  heDieuHanh: NodeJS.Platform;
  caiDat: CaiDat;
  viec: ViecHienThi[];
  /** Lỗi kết nối gần nhất (mất mạng, máy chủ 5xx) — null khi ổn. */
  loiMang: string | null;
  /** Thư mục kết quả thật: `<thuMucTai>/CT Lồng Tiếng`. */
  thuMucKetQua: string;
}

/** Cài đặt › Kết nối Claude Code (khoá bí mật KHÔNG bao giờ có ở đây — nằm trong tệp cầu, MCP tự đọc). */
export interface TrangThaiMcpNgoaiIpc {
  bat: boolean;
  lenh: string;
  cauHinh: string;
  tepCau: string;
  mcpJs: string;
  dungNode: boolean;
  dangNghe: boolean;
  canhBao?: string;
}

export interface MucThuVien {
  id: string;
  tieuDe: string;
  ngay: string;
  nguon: string | null;
  link: string | null;
  ngonNgu: string | null;
  thoiLuong: number | null;
  /** URL `ctlt-media://` phát được trong renderer. */
  vi: string | null;
  viGoc: string | null;
  coPhuDeVi: boolean;
  coPhuDeGoc: boolean;
  tongDungLuong: number;
  /** Mốc tạo thư mục (ms) — để sắp theo ngày tải về. */
  taoLuc: number;
  /** Video lồng tiếng (trạm) hay video tự quay nhập vào để dựng. */
  loai: 'long-tieng' | 'tu-quay';
  /** Có dự án chỉnh sửa hoặc bản xuất. */
  daChinhSua: boolean;
  /** Các bản đã xuất từ trình dựng (`… [chỉnh sửa].mp4`). */
  banXuat: Array<{ ten: string; url: string; dungLuong: number }>;
  /** Ảnh bìa của bản xuất mới nhất (nếu có). */
  anhBia: string | null;
  /** Mục B-roll nhập từ video stock của kho (ẩn khỏi lưới thư viện, dùng làm nguồn video phủ). */
  khoId?: string;
}

export type ThaoTacBoSuuTap =
  | { loai: 'tao'; ten: string }
  | { loai: 'doi-ten'; id: string; ten: string }
  | { loai: 'xoa'; id: string }
  | { loai: 'gan'; id: string; mucId: string; bat: boolean };

/** Kết quả mở một mục trong trình dựng. */
export interface MoDuAn {
  duAn: DuAn | null;
  /** Có tệp dự án nhưng hỏng ⇒ đã đọc phần đọc được. */
  canhBao: string | null;
  rong: number | null;
  cao: number | null;
  thoiLuong: number | null;
  /** Việc nền (hàng đợi đêm / EX) đang giữ mục ⇒ cửa sổ chính mở CHỈ ĐỌC, kèm câu báo người dùng (CHEO). */
  chiDoc?: string | null;
}

export interface CauHinhXuat {
  duAn: DuAn;
  /** Số khung ảnh phủ sẽ gửi (k0000.png …). */
  soKhung: number;
  /** Nhãn preset gắn vào tên tệp (`… [TikTok 9x16].mp4`); thiếu = `[chỉnh sửa]`. */
  nhan?: string;
  /** Xuất CHỈ TIẾNG (I6b): m4a | mp3 | wav — bỏ phần hình, cùng chuỗi trộn tiếng + LUFS. */
  chiTieng?: DinhDangTieng;
}

export interface TienDoXuat {
  phien: string;
  giai: 'chuan-bi' | 'nen' | 'tach-nguoi' | 'ma-hoa' | 'anh-bia' | 'xong' | 'loi' | 'huy';
  phanTram: number;
  /** Giây đã mã hoá / tổng giây bản xuất. */
  daLam: number;
  tong: number;
  maHoa?: string;
  tep?: string;
  loi?: string;
  /** Lời ghi nguồn tài nguyên kho đã dùng (cũng ghi ra tệp `… — ghi nguồn.txt` cạnh bản xuất). */
  ghiNguon?: string;
}

/** Tư liệu xem trước của một tệp video (tạo nền, xem `main/tuLieu.ts`). */
export interface TuLieu {
  /** Nguồn nặng (4K / HEVC…) ⇒ nên xem trước bằng proxy. */
  canProxy: boolean;
  /** URL proxy 720p khi đã có. */
  proxy: string | null;
  /** Đang tạo proxy: 0..99. */
  tienDoProxy: number | null;
  /** Đỉnh biên độ 0..255 (base64), `tocDo` mẫu/giây. */
  songAm: { tocDo: number; du: string } | null;
  daiAnh: { url: string; soAnh: number; cot: number; hang: number; rongO: number; caoO: number; buoc: number } | null;
  /** Kết quả tách giọng / nhạc (demucs) nếu đã có. */
  tach?: { giong: string; nhac: string } | null;
  /** Khoá tệp (để khớp với việc AI đang chạy). */
  khoa?: string;
}

export interface KetQuaThaoTac {
  ok: boolean;
  loi?: string;
  /** Thiếu model AI (shared/moHinh.ts) ⇒ renderer mở hộp hỏi tải. */
  thieuMoHinh?: string[];
}

/** API preload phơi cho renderer (`window.ctlt`). */
export interface CtltApi {
  layTrangThai(): Promise<TrangThaiApp>;
  onCapNhat(cb: (s: TrangThaiApp) => void): () => void;
  onMoTrinhPhat(cb: (mucId: string) => void): () => void;
  ketNoi(ma: string): Promise<KetQuaThaoTac>;
  dangXuat(): Promise<void>;
  moTrangWeb(): Promise<void>;
  taoViecLink(url: string, tuyChon: TuyChonViec): Promise<KetQuaThaoTac>;
  chonTep(tuyChon: TuyChonViec): Promise<KetQuaThaoTac>;
  /** Tệp kéo thả — đường dẫn lấy trong preload, renderer không chạm tới. */
  keoThaTep(tep: File[], tuyChon: TuyChonViec): Promise<KetQuaThaoTac>;
  huyViec(id: string): Promise<KetQuaThaoTac>;
  thuLai(id: string): Promise<KetQuaThaoTac>;
  taiTrenMay(id: string): Promise<KetQuaThaoTac>;
  taiVe(id: string): Promise<KetQuaThaoTac>;
  moThuMucViec(id: string): Promise<void>;
  thuVien(): Promise<MucThuVien[]>;
  moThuMucMuc(id: string): Promise<void>;
  docPhuDe(id: string, loai: 'vi' | 'goc'): Promise<string | null>;
  /** Mốc từng từ (Whisper) của phụ đề tiếng Việt: [{a, b, w}] giây nguồn; null = chưa có. */
  docMocTu(id: string): Promise<Array<{ a: number; b: number; w: string }> | null>;
  /** Ghi lại phụ đề tiếng Việt đã sửa (giữ bản cũ đuôi .bak một lần); kèm mốc từng từ đã sửa chữ nếu có. */
  ghiPhuDe(id: string, srt: string, tu?: Array<{ a: number; b: number; w: string }> | null): Promise<KetQuaThaoTac>;
  luuCaiDat(p: Partial<CaiDat>): Promise<KetQuaThaoTac>;
  chonThuMucTai(): Promise<KetQuaThaoTac>;
  moThuMucTai(): Promise<void>;
  lamMoi(): Promise<void>;
  dsNhac(): Promise<{ ok: boolean; loi?: string; ds: BaiNhacHienThi[] }>;
  /** Chọn tệp "Nhạc của tôi" bằng hộp thoại; main nhớ đường dẫn, renderer chỉ nhận tên. */
  chonNhacTep(): Promise<{ ok: boolean; loi?: string; ten?: string }>;

  nguoiDung(): Promise<NguoiDungThuVien>;
  luuXem(mucId: string, viTri: number, thoiLuong: number): Promise<NguoiDungThuVien>;
  datDaXem(mucId: string, daXem: boolean): Promise<NguoiDungThuVien>;
  boSuuTap(t: ThaoTacBoSuuTap): Promise<NguoiDungThuVien>;
  /** URL ảnh thu nhỏ (`ctlt-media://anh-nho/…`), tạo bằng ffmpeg lần đầu rồi giữ trong bộ đệm. */
  anhNho(mucId: string): Promise<string | null>;
  /** Nhập video tự quay vào thư viện để dựng (hộp thoại / kéo thả). Trả mã các mục mới. */
  nhapChon(): Promise<{ ok: boolean; loi?: string; them: string[] }>;
  nhapTha(tep: File[]): Promise<{ ok: boolean; loi?: string; them: string[] }>;
  /** Hiện một tệp của mục trong Finder/Explorer. */
  hienTep(mucId: string, ten: string): Promise<void>;

  docDuAn(mucId: string): Promise<MoDuAn>;
  luuDuAn(mucId: string, duAn: DuAn): Promise<KetQuaThaoTac>;
  /** Chọn ảnh/logo bằng hộp thoại ⇒ main chép vào `<mục>/tai-nguyen/`, trả tên + data URL để vẽ. */
  chonAnhLop(mucId: string): Promise<{ ok: boolean; loi?: string; tep?: string; url?: string }>;
  /** Như chonAnhLop nhưng theo ĐƯỜNG DẪN (Trợ lý / Claude Code: `thao_tac {hanhDong: "nhap_anh"}`) — main kiểm đường dẫn (main/duongDanNhap.ts). */
  anhTuDuongDan(mucId: string, duongDan: string): Promise<{ ok: boolean; loi?: string; tep?: string; url?: string }>;
  docAnhLop(mucId: string, tep: string): Promise<string | null>;
  /** Bản đồ chiều sâu của ảnh lớp (parallax 2.5D): `ai` = Depth Anything V2 trên máy (cần gói do-sau), `nhanh` = tách người + dốc dọc. */
  taoDoSau(mucId: string, tep: string, cach: 'ai' | 'nhanh'): Promise<{ ok: boolean; loi?: string; tep?: string; cach?: 'ai' | 'tach-nguoi' | 'doc'; thieuMoHinh?: string[] }>;
  xuatMo(mucId: string, c: CauHinhXuat): Promise<{ ok: boolean; loi?: string; phien?: string }>;
  /** Stems theo vai (J2, main/xuatVai.ts): mỗi vai có tiếng ⇒ một WAV trong `<Tên> [stems]/`; vai = danh sách mã (thiếu = mọi vai có tiếng). */
  xuatStems(mucId: string, duAn: unknown, vai?: string[]): Promise<{ ok: boolean; loi?: string; thuMuc?: string; tep?: Array<{ vai: string; ten: string; tep: string }>; boQua?: string[] }>;
  xuatKhung(phien: string, chiSo: number, png: Uint8Array): Promise<KetQuaThaoTac>;
  /** Chuyển cảnh GL: lấy khung hai bên mỗi chỗ nối GL (đúng như vào xfade). */
  xuatCanhGL(phien: string): Promise<{ ok: boolean; loi?: string; canh?: Array<{ i: number; ten: string; so: number; rong: number; cao: number }> }>;
  xuatDocCanh(phien: string, i: number, ben: 'a' | 'b', k: number): Promise<Uint8Array | null>;
  xuatKhungCanh(phien: string, i: number, k: number, png: Uint8Array): Promise<KetQuaThaoTac>;
  /** Bắt đầu mã hoá; tiến độ về qua `onTienDoXuat`. `doan` = chuỗi (chỉ số khung, độ dài giây) theo thời gian. */
  /** `doanSau` = tầng ảnh phủ đặt SAU người (chữ sau chủ thể) — cần tách người khi xuất. */
  /** `maHoa`: 'tu-dong' (mặc định — chip mã hoá của máy nếu có) | 'phan-mem' (x264) | 'hevc' (HEVC phần cứng); bộ hỏng thì main tự lùi bộ kế. */
  xuatChay(phien: string, doan: Array<{ k: number; dai: number }>, doanSau?: Array<{ k: number; dai: number }>, tangHoa?: Array<{ che: string; doan: Array<{ k: number; dai: number }> }>, maHoa?: 'tu-dong' | 'phan-mem' | 'hevc', matNa?: import('./matNaXuat').MatNaXuatVao): Promise<KetQuaThaoTac>;
  xuatHuy(phien: string): Promise<void>;
  onTienDoXuat(cb: (t: TienDoXuat) => void): () => void;
  /** Proxy / sóng âm / dải ảnh của bản video `ban` của mục; thiếu thì main tạo nền rồi báo `onTuLieuDoi`. */
  tuLieu(mucId: string, ban: 'vi' | 'viGoc'): Promise<TuLieu>;
  /** Kho tài nguyên CT Studio trên máy (đọc lười, chỉ đọc). Tệp kho phục vụ ở `ctlt-media://kho/<đường dẫn>`. */
  kho(): Promise<TrangThaiKho>;
  /** Tải tệp của mục kho không đóng gói (URL `taiVe` của kho.json, miễn phí) về dữ liệu app; đã có ⇒ daCo. */
  khoTai(id: string): Promise<{ ok: boolean; loi?: string; daCo?: boolean }>;
  /** Văn bản GIAY-PHEP.md của kho (lõi trước, rồi kho ngoài); null nếu không có. */
  khoGiayPhep(): Promise<string | null>;
  /** Bắt nhịp: tệp trong kho (`kho`, kèm BPM kho làm gợi ý) hoặc tiếng của video một mục thư viện. */
  nhip(nguon: { kho: string; bpm?: number | null } | { mucId: string; ban: 'vi' | 'viGoc' }): Promise<{ ok: boolean; loi?: string; bpm?: number; beat?: number[]; downbeat?: number[] }>;
  /** J5 mixer — đo ebur128 từng kênh (sau dải kênh) + bản trộn cuối của dự án: dựng riêng phần tiếng như bản xuất, không dựng hình. `buoc` > 0 ⇒ kèm độ to tức thời mỗi `buoc` giây. `banXuat` = số đo ghi lúc xuất gần nhất (do-am.json). */
  doAmKenh(mucId: string, duAn: unknown, buoc?: number): Promise<{ ok: boolean; loi?: string; do?: KetQuaDoAm; banXuat?: KetQuaDoAm | null; tong?: number }>;
  /** K5 — chỉ mục phụ âm thanh (đỉnh SFX, BPM / độ to / độ sáng nhạc) đo trên máy, cache ở userData; bỏ rels = cả kho loại đó. */
  chiMucAmKho(loai: 'sfx' | 'nhac', rels?: string[]): Promise<{ ok: boolean; loi?: string; chiMuc?: Record<string, ChiMucSfx | ChiMucNhac>; moi?: number; thieu?: number; giay?: number }>;
  /** Công cụ AI trên máy: Python, gói đã cài, việc đang chạy. */
  congCu(): Promise<TrangThaiCongCu>;
  congCuCai(goi: GoiAi): Promise<KetQuaThaoTac>;
  onCongCuDoi(cb: (t: TrangThaiCongCu) => void): () => void;
  /** Trình quản lý model AI (shared/moHinh.ts): trạng thái từng model, dung lượng, Python. `doVenv` = đo lại thư viện Python. */
  moHinh(doVenv?: boolean): Promise<TrangThaiMoHinh>;
  /** Tải model (người dùng ĐÃ đồng ý) — chờ tới khi xong / lỗi / huỷ. Có phần dở ⇒ tải tiếp. */
  moHinhTai(id: string): Promise<{ ok: boolean; loi?: string; huy?: boolean }>;
  moHinhHuy(id: string): Promise<{ ok: boolean }>;
  moHinhXoa(id: string): Promise<{ ok: boolean; loi?: string }>;
  onMoHinhDoi(cb: (t: TrangThaiMoHinh) => void): () => void;
  /** Tách giọng/nhạc tiếng của bản video `ban` của mục (chạy nền; xong thì `tuLieu` có `tach`). */
  tachNhac(mucId: string, ban: 'vi' | 'viGoc'): Promise<KetQuaThaoTac>;
  /** Dò khoảng lặng của các nguồn clip ('' = video chính của `mucId`, bản `ban`) — giây nguồn. */
  khoangLang(mucId: string, ban: 'vi' | 'viGoc', dsNguon: string[], nguong: number, toiThieu: number): Promise<{ ok: boolean; loi?: string; khoang?: Array<{ nguon: string; a: number; b: number }> }>;
  /** Từ đệm (ờ, à…) + chỗ ậm ừ — cần mốc từng từ của Phụ đề tự động; `thieu` = nguồn chưa có mốc từ. */
  tuDem(mucId: string, ban: 'vi' | 'viGoc', dsNguon: string[]): Promise<{ ok: boolean; loi?: string; khoang?: Array<{ nguon: string; a: number; b: number; ly: 'tu' | 'ngap' }>; thieu?: string[] }>;
  /** Làm sạch tiếng thu (I3): đo tiếng của nguồn (ồn nền, LUFS, đỉnh, RT60 ước lượng) + học hồ sơ ồn từ đoạn im (`doan` hoặc tự tìm). */
  lamSachDo(mucId: string, ban: 'vi' | 'viGoc', nguon: string, doan?: { a: number; b: number } | null): Promise<{ ok: boolean; loi?: string; do?: DoTieng }>;
  /** Nghe thử A/B: đoạn [a, b] giây nguồn của `nguon` ⇒ hai tệp tạm (gốc / đã làm sạch theo `cauHinh`) + số đo cả hai. */
  lamSachNghe(mucId: string, ban: 'vi' | 'viGoc', nguon: string, a: number, b: number, cauHinh: LamSachThu, amLuong: number, doanIm?: { a: number; b: number } | null): Promise<{ ok: boolean; loi?: string; goc?: string; sach?: string; doGoc?: DoTieng; doSach?: DoTieng; a?: number; b?: number; chuoi?: string }>;
  /** Vision trên máy: theo mặt/người (`mat`, reframe) hoặc bám một vùng (`bam`) trong khúc [a, b] giây nguồn. */
  theoDoi(mucId: string, nguon: string, ban: 'vi' | 'viGoc', a: number, b: number, cheDo: 'mat' | 'bam', vung?: [number, number, number, number]): Promise<{ ok: boolean; loi?: string; mau?: Array<{ t: number; r: [number, number, number, number] | null; c?: number }> }>;
 /** Trợ lý AI: `claude` CÓ SẴN trên máy (tài khoản của người dùng), chỉ dùng công cụ MCP của trình dựng. */
  troLyCo(): Promise<{ co: boolean; viTri: string | null }>;
  troLyHoi(cau: string, phien: string, tiep: boolean, model?: string): Promise<{ ok: boolean; loi?: string; chuaCo?: boolean; phien?: string }>;
  troLyHuy(phien: string): Promise<void>;
  /**
   * Bộ não CuongMini (máy chủ) dùng được không — cần mã kết nối đã lưu + máy chủ có tuyến + admin chưa tắt. `cau` = lý do
   * khi không dùng được (hiện ở ô chọn). App không bao giờ cầm khoá LLM.
   */
  troLyMayChuCo(): Promise<{ co: boolean; cau?: string }>;
  /** Một câu hỏi qua CuongMini: sự kiện về `onTroLySuKien` (cùng hình stream-json), huỷ bằng `troLyHuy(phien)`. */
  troLyMayChuHoi(cau: string, phien: string, tiep: boolean): Promise<{ ok: boolean; loi?: string; phien?: string }>;
  onTroLySuKien(cb: (su: unknown) => void): () => void;
  /** Renderer phục vụ lời gọi công cụ của MCP (chạy lớp lệnh / đọc dự án) — trả bằng hàm trả về. */
  onTroLyGoi(cb: (ten: string, thamSo: unknown) => Promise<{ ketQua?: unknown; loi?: string }>): () => void;
  /** main yêu cầu mở trình dựng của một mục (Claude Code ngoài app gọi mo_du_an). */
  onMoDung(cb: (mucId: string) => void): () => void;
  onBaoDung(cb: (cau: string) => void): () => void;
  /** "Kết nối Claude Code": lệnh `claude mcp add` + trạng thái cầu cho Claude Code chạy ngoài app. */
  mcpNgoaiTrangThai(): Promise<TrangThaiMcpNgoaiIpc>;
  mcpNgoaiDat(bat: boolean): Promise<TrangThaiMcpNgoaiIpc>;
  /** "Tự dựng một lệnh" — gọi công cụ dung-video có sẵn trên máy (dung.sh). */
  tuDungTrangThai(): Promise<{ co: boolean; daCai: boolean; viTri: string; loi?: string }>;
  tuDungChay(mucId: string, tc: { khung: 'ca-hai' | 'doc' | 'ngang'; tieuDe?: string; giuLang?: boolean; nhanh?: boolean; ngonNgu?: 'vi' | 'en'; khongPhuDe?: boolean }): Promise<{ ok: boolean; loi?: string; thuMuc?: string; tep?: Array<{ ten: string; duongDan: string; kieu: 'video' | 'phu-de' | 'anh' | 'chu' | 'khac' }> }>;
  tuDungHuy(mucId: string): Promise<void>;
  onTuDungDong(cb: (mucId: string, dong: string) => void): () => void;
  /** Mở / hiện trong Finder / nhập vào thư viện một tệp kết quả tự dựng (chỉ trong thư mục thư viện). */
  tuDungTep(duongDan: string, viec: 'mo' | 'finder' | 'nhap'): Promise<{ ok: boolean; loi?: string; them?: string[] }>;
  /** Brand kit của kênh (G2): đọc / ghi tệp brand.json, chọn logo ảnh, chép logo vào tài nguyên của mục. */
  brandDoc(): Promise<{ brand: BrandKit; thuMuc: string; canhBao?: string }>;
  brandGhi(brand: unknown): Promise<{ ok: boolean; loi?: string; brand?: BrandKit }>;
  brandChonLogo(): Promise<{ ok: boolean; loi?: string; brand?: BrandKit }>;
  brandLogoVaoMuc(mucId: string): Promise<{ ok: boolean; loi?: string; tep?: string; url?: string }>;
  brandMoThuMuc(): Promise<void>;
  /** "Công thức của tôi" (M2): chip chat do người dùng lưu — userData/cong-thuc.json; xuất / nhập tệp JSON qua hộp thoại. */
  congThucDoc(): Promise<{ ds: CongThucCuaToi[]; tep: string; canhBao?: string }>;
  congThucGhi(ds: unknown): Promise<{ ok: boolean; loi?: string; ds?: CongThucCuaToi[] }>;
  congThucXuat(): Promise<{ ok: boolean; tep?: string; loi?: string; so?: number }>;
  congThucNhap(): Promise<{ ok: boolean; loi?: string; ds?: CongThucCuaToi[]; them?: number; trung?: number; boQua?: number }>;
  /** Hàng đợi dựng đêm (G4) + EX hằng ngày (G7). */
  hangDemTrangThai(): Promise<TrangThaiHangDemIpc>;
  hangDemDat(o: { bat?: boolean; cauHinh?: Partial<CauHinhHangDem> }): Promise<KetQuaThaoTac>;
  hangDemChayNgay(): Promise<{ ok: boolean; loi?: string; cach?: string }>;
  hangDemMo(noi: 'vao' | 'ra' | 'ex'): Promise<void>;
  exHangNgayChay(mucId: string, o: { ngonNgu?: 'vi' | 'en'; tieuDe?: string; boQua?: string[] }): Promise<KetQuaThaoTac>;
  /** Bám vật dưới điểm neo của lớp (từ giây bắt đầu lớp) ⇒ các khoá vị trí theo giây dựng. */
  bamLop(mucId: string, duAn: DuAn, lopId: string): Promise<{ ok: boolean; loi?: string; khoa?: Array<{ t: number; x: number; y: number }> }>;
  /** J3 — Roto AI (SAM 2 trên máy): bấm điểm vào vật ở giây dựng t ⇒ chuỗi mặt nạ cạnh mục; `do` = số đo tốc độ. */
  rotoChay(mucId: string, duAn: DuAn, thamSo: { clip: string; t: number; diem: number[][]; moHinh?: 'tiny' | 'small' }): Promise<import('./matNaXuat').KetQuaRoto>;
  /** J3 — đọc `so` khung PNG (L + alpha) của chuỗi roto từ khung `tu`. */
  rotoKhung(mucId: string, id: string, tu: number, so: number): Promise<Uint8Array[]>;
  rotoXoa(mucId: string, id: string): Promise<{ ok: boolean }>;
  /** J3 — bám mặt nạ theo vật (Vision): độ dời theo giây NGUỒN, chuẩn khung ra. */
  bamMatNa(mucId: string, duAn: DuAn, thamSo: { clip: string; t: number; x: number; y: number; rong?: number; cao?: number }): Promise<{ ok: boolean; loi?: string; khoa?: Array<{ t: number; dx: number; dy: number }> }>;
  /** Xoá vật & tái tạo nền cho vùng `vung` (hiệu ứng 'xoa') của clip — trên máy, ffmpeg + JS, không model. */
  xoaVatChay(mucId: string, duAn: DuAn, thamSo: { clip: string; vung: string }): Promise<import('../main/xoaVat').KetQuaXoaVat>;
  /** Đọc `so` miếng vá (PNG RGBA) từ khung `tu` kèm vị trí px nguồn. */
  xoaVatKhung(mucId: string, id: string, tu: number, so: number): Promise<Array<{ png: Uint8Array; x: number; y: number }>>;
  xoaVatXoa(mucId: string, id: string): Promise<{ ok: boolean }>;
  /** Chỗ đổi cảnh trong khúc nguồn của clip (giây nguồn). */
  catCanhClip(mucId: string, duAn: DuAn, clip: string): Promise<{ ok: boolean; loi?: string; tai?: number[] }>;
  /** K3 — AI hình ảnh trên máy (main/hinhAi.ts): bám mặt / vật kèm cỡ + xoay, siêu nét Real-ESRGAN (dựng / huỷ / xoá / khung mẫu / tình trạng). */
  hinhAi<K extends keyof ViecHinhAi>(mucId: string, duAn: DuAn, viec: K, thamSo: ViecHinhAi[K]['vao']): Promise<ViecHinhAi[K]['ra']>;
  /** Một khung ở giây dựng T với chuỗi màu thật của bản xuất (LUT…) — data URL. */
  khungMau(mucId: string, duAn: DuAn, t: number, cheDo?: 'mau' | 'nguoi'): Promise<{ ok: boolean; loi?: string; url?: string }>;
  /** LECHKHUNG — giây nguồn để tua <video> khung xem khi DỪNG ở giây dựng t ⇒ hiện đúng khung bản xuất (main/khungXem.ts). */
  giayXemKhung(mucId: string, duAn: Pick<DuAn, 'chuoi' | 'amThanh'>, t: number): Promise<{ ok: boolean; loi?: string; tn?: number }>;
  /** Màu toàn bài nướng thành LUT 3D bằng chuỗi ffmpeg của bản xuất (shared/nuongMau.ts) — `du` RGBA Float32 N³, null = không có gì để nướng. */
  nuongMau(mau: DuAn['mau']): Promise<{ ok: boolean; loi?: string; khoa?: string; n?: number; du?: Float32Array | null; ms?: number }>;
  /** J7 — dựng (nếu chưa có) tệp chạy ngược / khung đứng của clip ⇒ URL phát (xem `shared/tepJ7.ts`). */
  tepJ7(mucId: string, y: YeuCauJ7): Promise<{ ok: boolean; loi?: string; url?: string }>;
  /** Phụ đề tự động bằng Whisper trên máy cho video của mục (chạy nền; xong thì có tệp .srt cạnh video). */
  taoPhuDe(mucId: string, ngonNgu: 'auto' | 'vi' | 'en' | 'zh'): Promise<KetQuaThaoTac>;
  /** Chép một ảnh trong kho (sticker/khung) vào tài nguyên của dự án ⇒ dùng như ảnh lớp phủ. */
  khoVaoMuc(mucId: string, duongDan: string): Promise<{ ok: boolean; loi?: string; tep?: string; url?: string }>;
  /** Video stock của kho ⇒ mục thư viện B-roll (ẩn, dùng lại theo id kho) để làm video phủ; trả mã mục + độ dài. */
  khoVideoVaoThuVien(khoId: string): Promise<{ ok: boolean; loi?: string; mucId?: string; thoiLuong?: number | null; rong?: number | null; cao?: number | null; daCo?: boolean }>;
  /** Soát trước khi giao: đo bản xuất `ten` (null = bản mới nhất của mục) bằng ffmpeg trên máy. */
  soatBanXuat(mucId: string, ten: string | null): Promise<{ ok: boolean; loi?: string; do?: DoBanXuat }>;
  /** Gói đăng bài: khung nét của nguồn (giây nguồn) phủ W×H, điểm (cx, cy) đặt ở (fx, fy) của ảnh — nền thumbnail (data URL + cỡ phóng iw×ih, góc cắt x, y). */
  goiDangBaiKhung(mucId: string, nguon: string, ban: 'vi' | 'viGoc', tn: number, W: number, H: number, cx: number, cy: number, fx: number, fy: number): Promise<{ ok: boolean; loi?: string; url?: string; iw?: number; ih?: number; x?: number; y?: number }>;
  /** Ghi các tệp của gói vào `<mục>/goi-dang-bai/` (tên tệp đơn, không đường dẫn). */
  goiDangBaiGhi(mucId: string, tep: Array<{ ten: string; du: string | Uint8Array }>): Promise<{ ok: boolean; loi?: string; thuMuc?: string; tep?: string[] }>;
  goiDangBaiMo(mucId: string): Promise<void>;
  /** Đồng bộ theo sóng âm (I4): nguồn `b` khớp giờ theo nguồn `a` ('' = video chính của mục, hoặc mã mục) ⇒ t_b = lech + toc · t_a. */
  dongBoNguon(mucId: string, a: string, b: string): Promise<{ ok: boolean; loi?: string; kq?: KetQuaDongBoNguon }>;
  /** Bản đề xuất dựng (G1) lưu cạnh dự án: `de-xuat-dung.json`. Ghi `null` = xoá. */
  deXuatDoc(mucId: string): Promise<DeXuatDung | null>;
  deXuatGhi(mucId: string, deXuat: DeXuatDung | null): Promise<KetQuaThaoTac>;
  /** K6: mục thư viện CON của một phiên bản viral (clone APFS mục gốc; `dungLai` = mục con cũ còn tồn tại thì dùng lại). */
  viralTaoMuc(mucId: string, hauTo: string, dungLai: string | null): Promise<{ ok: boolean; loi?: string; mucId?: string; moi?: boolean }>;
  /** K6: bộ 3 phiên bản viral của mục (`viral.json`); ghi `null` = xoá tệp (mục con giữ nguyên). */
  viralDoc(mucId: string): Promise<BoViral | null>;
  viralGhi(mucId: string, bo: BoViral | null): Promise<KetQuaThaoTac>;
  /**
   * L1: chỉ mục hiểu video của mục (`hieu-video.json`). `chay` = lập nếu chưa có / hết hạn (nền), `cho` = đợi lập xong,
   * `lamLai` = bỏ bộ đệm, `chepLoi` = chưa có lời thì chạy Whisper (nếu đã cài), `anh` = kèm contact sheet (data URL).
   */
  hieuVideo(mucId: string, o?: { chay?: boolean; cho?: boolean; lamLai?: boolean; chepLoi?: boolean; anh?: boolean }): Promise<KetQuaHieuVideo>;
  /** L3 tự kiểm: mặt / người / vùng nổi bật (Apple Vision) của các khung BGRA W×H (≤ 64) — chuẩn 0..1 gốc trên-trái. */
  tuKiemVision(khung: Uint8Array[], W: number, H: number): Promise<{ ok: boolean; loi?: string; khung?: KhungVisionTuKiem[] }>;
  /**
   * KHUNGDU: khung nháp phần VIDEO ở giây dựng t bằng bộ lọc của bản xuất (trộn chuyển cảnh, video phủ / PiP, motion blur, màu,
   * look) — JPEG cạnh ngắn 540. Chuyển cảnh GL ⇒ lượt đầu trả `canhGL` (hai bên chỗ nối) để renderer vẽ shader rồi gọi lại kèm `gl`.
   */
  khungNhap(mucId: string, duAn: DuAn, t: number, phu?: { matNa?: Record<string, Uint8Array>; gl?: Array<Uint8Array | null> }): Promise<{ ok: boolean; loi?: string; url?: string; canhGL?: Array<{ j: number; ten: string; p: number; a: string; b: string }>; ghiChu?: string[] }>;
  /** L2: học phong cách từ mục thư viện / tệp / link / ảnh / mô tả ⇒ preset (chỉ số đo) và lưu. */
  phongCachHoc(y: { mucId?: string; tep?: string; link?: string; anh?: string[]; moTa?: string; ten?: string }): Promise<{ ok: boolean; loi?: string; pc?: PhongCach; doMat?: Record<string, number> }>;
  phongCachDoc(): Promise<{ ds: PhongCach[]; tep: string; canhBao?: string }>;
  phongCachSua(hanhDong: 'xoa' | 'doi-ten', khoa: string, ten?: string): Promise<{ ok: boolean; loi?: string; pc?: PhongCach }>;
  /** L4b: lưu phiên bản của một lượt AI (dự án trước + sau, không media) vào `<mục>/.phien-ban/`; trần 30 bản / 40 MB. */
  phienBanLuu(mucId: string, b: { cau: string; nguon: import('./phienBan').NguonPhienBan; soLenh: number; soBuoc: number; truoc: DuAn; sau: DuAn; luc?: number; thay?: string; choPhepGiong?: boolean }): Promise<{ ok: boolean; loi?: string; meta?: import('./phienBan').MetaPhienBan; boQua?: string; daXoa?: string[]; daThay?: string }>;
  /** L4b: danh sách phiên bản (mới nhất trước) — dự án chưa có `.phien-ban` ⇒ rỗng. */
  phienBanDs(mucId: string): Promise<{ ds: import('./phienBan').MetaPhienBan[]; tran: { so: number; dungLuong: number }; tongDungLuong: number }>;
  /** L4b: đọc trọn một phiên bản (dự án trước + sau). */
  phienBanDoc(mucId: string, id: string): Promise<import('./phienBan').PhienBan | null>;
  /** Xoá một phiên bản ({id}) hoặc mọi bản của mục ({tatCa: true}) — CHỈ nút của người dùng (AI không có đường gọi); không đổi dự án, không vào ⌘Z. */
  phienBanXoa(mucId: string, muc: { id: string } | { tatCa: true }): Promise<{ ok: boolean; loi?: string; daXoa: string[]; ds: import('./phienBan').MetaPhienBan[]; tongDungLuong: number }>;
  /** Nhập một thư mục cảnh quay (các video ngay trong thư mục) hoặc một tệp video vào thư viện theo đường dẫn. */
  nhapDuong(duong: string): Promise<{ ok: boolean; loi?: string; them: string[] }>;
  /** I5 học tiếng Anh: dữ liệu học `hoc-tieng-anh.json` của mục (null = chưa có). */
  hocAnhDoc(mucId: string): Promise<HocTiengAnh | null>;
  hocAnhGhi(mucId: string, d: HocTiengAnh): Promise<KetQuaThaoTac>;
  /** Ghi tệp xuất (.srt .vtt .csv .tsv .txt) vào thư mục mục. */
  hocAnhTep(mucId: string, ten: string, noiDung: string): Promise<{ ok: boolean; loi?: string; duong?: string; ten?: string }>;
  /** Whisper chép bản thu để chấm phát âm (không prompt, temperature 0; giây nguồn; nhớ đệm). */
  hocAnhAsr(mucId: string, tu?: number, den?: number): Promise<{ ok: boolean; loi?: string; tu?: TuAsr[]; daNho?: boolean }>;
  /** AI bằng Claude Code trên máy: dịch câu / tra từ / gợi ý từ đáng học. */
  hocAnhAi(viec: 'dich' | 'tra-tu' | 'goi-y', duLieu: unknown, model?: string): Promise<{ ok: boolean; loi?: string; ketQua?: unknown; chuaCo?: boolean }>;
  onTuLieuDoi(cb: () => void): () => void;
  // ── Máy nhắc chữ (I2). Renderer nên gọi qua `renderer/nhacChu/api.ts`, không gọi thẳng. ──
  nhacChuTrangThai(): Promise<TrangThaiNhacChu>;
  nhacChuMo(): Promise<KetQuaThaoTac>;
  nhacChuDong(): Promise<void>;
  nhacChuKichBan(chu: string, tieuDe?: string): Promise<{ ok: boolean; loi?: string; soCau?: number }>;
  nhacChuCaiDat(c: Partial<CaiDatNhacChu>): Promise<TrangThaiNhacChu>;
  nhacChuLenh(l: LenhNhacChu): Promise<void>;
  nhacChuMoTep(): Promise<{ ok: boolean; chu?: string; ten?: string; loi?: string }>;
  /** Dùng lại (hoặc `xoa`) một kịch bản gần đây. */
  nhacChuGanDay(id: string, xoa?: boolean): Promise<KetQuaThaoTac>;
  /** Chỉ cửa sổ nhắc gọi: báo vị trí đang đọc. */
  nhacChuViTri(v: { viTriTu: number; cau: number; dangChay: boolean }): Promise<void>;
  /** Chỉ cửa sổ nhắc gọi: mẩu tiếng mic 16 kHz mono cho bám giọng. */
  nhacChuAm(am: Float32Array): Promise<void>;
  onNhacChuDoi(cb: (s: TrangThaiNhacChu) => void): () => void;
  onNhacChuLenh(cb: (l: LenhNhacChu) => void): () => void;
  onNhacChuNghe(cb: (k: { chu: string; treMs: number; chepMs: number }) => void): () => void;

  // ── Quay (I1): màn hình + camera + mic ngay trong app. Hình/tiếng do renderer bắt (getDisplayMedia / getUserMedia +
  // MediaRecorder), main chỉ ghi tệp + ghép. Bản iPad: cài các hàm này bằng ReplayKit / AVCaptureSession.
  /** Quyền máy (ghi màn hình / camera / mic), đĩa trống, phiên quay dở của lần trước. */
  quayTrangThai(): Promise<TrangThaiQuayMay>;
  /** Hỏi quyền camera / mic của hệ điều hành (hộp thoại hệ thống). */
  quayXinQuyen(loai: 'camera' | 'mic'): Promise<QuyenMay>;
  /** Mở trang quyền trong System Settings (Ghi màn hình phải tự bật ở đó). */
  quayMoCaiDatQuyen(loai: 'man-hinh' | 'camera' | 'mic'): Promise<void>;
  /** Màn hình + cửa sổ đang mở (có ảnh nhỏ). */
  quayNguon(): Promise<{ ok: boolean; loi?: string; ds: NguonManHinh[] }>;
  /** Chốt nguồn cho lần `getDisplayMedia` kế tiếp của renderer (hết hạn 60 s). */
  quayChonNguon(id: string): Promise<boolean>;
  quayMo(o: { tieuDe?: string; vung?: number[] | null; nguon?: { id: string; ten: string; loai: 'man-hinh' | 'cua-so'; khung: NguonManHinh['khung'] } | null }): Promise<{ ok: boolean; loi?: string; phien?: string }>;
  /** Ghi nối một mẩu (~1 s) của một rãnh ra tệp. */
  quayGhi(phien: string, ranh: 'manHinh' | 'camera' | 'mic', mau: Uint8Array): Promise<{ ok: boolean; loi?: string; daGhi?: number }>;
  /** Mốc: bat-dau (kèm {ranh: {manHinh|camera|mic: {mime, lech ms, rong, cao}}, vung}) | tam-dung | tiep. */
  quayMoc(phien: string, su: 'bat-dau' | 'tam-dung' | 'tiep', o?: unknown): Promise<KetQuaThaoTac>;
  /** Dừng ⇒ ghép thành mục thư viện + dự án dựng (camera = video phủ tròn). Tiến độ qua `onQuayTienDo`. */
  quayXong(phien: string, o: { dai: number; vung?: number[] | null; tieuDe?: string; nhacChu?: { tu: number; tieuDe: string; kichBan: string; moc: Array<{ cau: number; chu: string; giay: number }> } | null }): Promise<KetQuaQuay>;
  quayHuy(phien: string): Promise<void>;
  /** Ghép một phiên quay dở (app chết giữa chừng). */
  quayKhoiPhuc(phien: string): Promise<KetQuaQuay>;
  /** Bật / tắt phím tắt toàn máy ⌥⌘R (quay / dừng) và ⌥⌘P (tạm dừng) — chỉ bật khi hộp Quay đang mở. */
  quayPhimTat(bat: boolean): Promise<{ ok: boolean; phim: string[] }>;
  onQuayPhim(cb: (phim: 'quay' | 'tam-dung') => void): () => void;
  onQuayTienDo(cb: (t: TienDoQuay) => void): () => void;

  // ── Tự zoom theo con trỏ + xuất chỉ tiếng (I6b)
  /** Rãnh con trỏ của bản quay (`<mục>/quay/con-tro.json`), đã đổi sang toạ độ + giây của video chính. */
  docConTro(mucId: string): Promise<{ ok: boolean; loi?: string; mau?: Array<[number, number, number]> }>;
  /** Định dạng xuất chỉ tiếng ffmpeg trên máy này làm được (mp3 cần libmp3lame). */
  dinhDangTieng(): Promise<DinhDangTieng[]>;

  /** Lịch đăng bài (đợt N) — hợp đồng ở shared/dangBaiIpc.ts. Không có token nào đi chiều main ⇒ renderer. */
  dangBai: DangBaiApi;
}

// ── Bộ kiểm đầu vào (main dùng) ───────────────────────────────────────────────

export function kiemId(v: unknown): string | null {
  return typeof v === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(v) ? v : null;
}

/** Mã mục thư viện = tên thư mục con (đã kiểm không có dấu phân cách / `..`). */
export function kiemMucId(v: unknown): string | null {
  if (typeof v !== 'string' || !v || v.length > 255) return null;
  if (/[\\/\u0000]/.test(v) || v === '.' || v === '..') return null;
  return v;
}

export function kiemTuyChon(v: unknown, macDinh: { lang: NgonNgu; goc: number; nhip: Nhip; nhacNen: CaiDat['nhacNen'] }): TuyChonViec {
  const o = (typeof v === 'object' && v !== null ? v : {}) as Record<string, unknown>;
  const lang = o.lang === 'zh' || o.lang === 'en' || o.lang === 'auto' ? o.lang : macDinh.lang;
  const goc = typeof o.goc === 'number' && Number.isFinite(o.goc) ? Math.round(Math.min(0.4, Math.max(0, o.goc)) * 100) / 100 : macDinh.goc;
  const nhip = o.nhip === 'tang-toc' || o.nhip === 'cho-giong' ? o.nhip : macDinh.nhip;
  const ten = typeof o.tenVideo === 'string' ? o.tenVideo.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 200) : '';
  const nhacNen = chuanHoaNhacNen(o.nhacNen, macDinh.nhacNen);
  return { lang, goc, nhip, nhacNen, ...(ten ? { tenVideo: ten } : {}) };
}

/** Link video: chỉ http(s), không mang tài khoản/mật khẩu. */
export function kiemLink(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (s.length > 2048) return null;
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (u.username || u.password) return null;
    return u.toString();
  } catch {
    return null;
  }
}
