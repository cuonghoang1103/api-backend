/**
 * "Dự án chỉnh sửa" — mô tả bản dựng của MỘT mục thư viện, lưu thành `du-an-chinh-sua.json` cạnh video để mở lại
 * sửa tiếp. Hàm ở đây THUẦN (không DOM, không Node) — main dùng để kiểm/chuẩn hoá dữ liệu renderer gửi, renderer
 * dùng để xem trước + chuẩn bị xuất; có test (`duAn.test.ts`).
 *
 * Phiên bản 2 (CT Studio đợt 2): rãnh video chính là CHUỖI CLIP (`chuoi`) nối liền nhau — mỗi clip là một khúc
 * [a, b] (giây NGUỒN) của video chính của mục (`nguon = ''`) hoặc của một mục thư viện khác (clip tự quay nhập vào).
 * Lớp phủ, mốc, ảnh bìa tính theo THỜI GIAN DỰNG (giây trên timeline, 0 = đầu bản xuất). Đoạn con và mốc nguồn
 * (màn xem nguồn) vẫn tính theo giây NGUỒN của video chính. Dự án v1 (cắt đầu/cuối + cắt bỏ) tự chuyển sang v2 khi
 * đọc (`chuanHoaDuAn`) — lớp phủ được dời theo phần đã cắt.
 *
 * Toạ độ lớp phủ chuẩn hoá theo khung hình ra: `x`,`y` là TÂM (0..1), `rong` là bề rộng / bề rộng khung. Cỡ chữ
 * (`co`) tính bằng px khi CẠNH NGẮN của khung = 1080 — khung xem trước nhỏ, bản 720p hay khung dọc 9:16 đều nhân theo `min(rộng, cao) / 1080`.
 */

import { laDuongKho } from './kho';
import { khoangDong, type ChuDong, type Em, type HoatHinh, type KhoaHinh, type KieuVao } from './hoatHinh';
import { DAI_MAU, KIEU_CU, MAU_MAC_DINH, NHIP_MAC_DINH, type CheDoHoaTron, type KieuCu, type DaiMau, type HieuUngNhip, type MauToanBai } from './hieuUng';
import { chuanHoaDiemToc, DONG_BANG_MAX, TEN_DUONG_CONG, TOC_MAX, TOC_MIN, type DiemToc, type DuongCong, type TiengToc } from './toc';
import { chuanHoaLook, lookCoTacDung, type Look } from './look';
import { chuanHoaDsLopMau, type LopMau } from './mauLop';
import { chuanHoaVungMatNa, type VungMatNa } from './matNaClip';
import { BA_CHIEU_MAC_DINH, chuanHoaBaChieu, chuDemSo, moRongAnh, moRongChu, type BaChieu, type DemSo, type NeoChu, type ThiSai } from './baChieu';
import { chuanHoaLottie, chuanHoaMoHinh, laTepLottie, laTepMoHinh, type LopLottie, type LopMoHinh } from './lopDong';
import { chuanHoaLamSach, type LamSachThu } from './lamSachThu';
import { chuanHoaKfAm, chuanHoaMixer, type DiemAm, type Mixer } from './mixer';
import { chuanHoaTuZoom, type DiemZoom } from './tuZoom';
import { chuanHoaNet, type NetClip } from './netClip';
import { chuanHoaDucking, type CauHinhDucking } from './amTuDong';
import { chuanHoaMulticam, type Multicam } from './multicam';
import { chuanHoaCauHinhVai, chuanHoaDsKhoi, chuanHoaNhomMuc, donKhoi, type CauHinhVai, type Khoi } from './vai';
import { chuanHoaHinhMoRong, KIEU_HINH, type HinhMoRong } from './hinh';
import { chuanHoaBieuThuc, type BieuThuc } from './bieuThuc';
import { chuanHoaDanLai, type DanLai } from './danLai';

export const TEP_DU_AN = 'du-an-chinh-sua.json';
export const THU_MUC_TAI_NGUYEN = 'tai-nguyen';

export type LoaiLop = 'chu' | 'anh' | 'hinh' | 'nhan';
export type KieuHinh = 'chu-nhat' | 'tron' | 'khung' | 'gach' | 'mui-ten' | 'da-giac' | 'sao' | 'duong' | 'tu-do';
export type RanhAm = 'vi' | 'viGoc' | 'tat';
export type ChatLuong = '720p' | '1080p';
/** Khung bản xuất: giữ tỉ lệ nguồn, hoặc theo nền tảng (YouTube 16:9, Reels/TikTok 9:16, vuông 1:1). */
export type KhungXuat = 'goc' | '16:9' | '9:16' | '1:1';
/** Nguồn khác tỉ lệ khung: cắt bớt (chọn vị trí giữ lại) hoặc thu vừa khung trên nền mờ của chính video. */
export type CachVua = 'cat' | 'nen-mo';

interface LopGoc {
  id: string;
  ten: string;
  batDau: number;
  ketThuc: number;
  x: number;
  y: number;
  rong: number;
  doMo: number;
  xoay: number;
  an: boolean;
  /** Khung hoá (keyframe) — giây tính từ đầu lớp; có ≥ 2 khoá thì vị trí/cỡ/xoay/độ mờ đi theo khoá. */
  khoa?: KhoaHinh[];
  /** Hiệu ứng vào / ra dựng sẵn. */
  hoatHinh?: HoatHinh;
  /** Nằm SAU người trong video (tách người trên máy) — chữ sau chủ thể. */
  sauNguoi?: boolean;
  /** Mặt nạ hình (trong hộp của lớp) + mềm viền. */
  matNa?: MatNa;
  /** Chế độ hoà trộn với video bên dưới (mặc định thường). */
  hoaTron?: HoaTron;
  /** Khối (compound, J2 — `shared/khoi.ts`) chứa lớp này, và vai (role) gán riêng (`shared/vai.ts`). */
  khoi?: string;
  vai?: string;
  /** Biểu thức số theo thuộc tính (J4, `shared/bieuThuc.ts`): wiggle / loop / time / lop("id").x… — không eval JS. */
  bieuThuc?: BieuThuc;
  /** K4b — neo dàn lại của lớp sinh từ mẫu motion / caption / chữ động (`danLai.ts`): đổi khung ⇒ dựng lại, không kéo giãn. */
  danLai?: DanLai;
}

export type HinhMatNa = 'tron' | 'chu-nhat' | 'ngang' | 'doc';
export interface MatNa {
  hinh: HinhMatNa;
  /** Mềm viền 0..1 (tỉ lệ cạnh ngắn của hộp). */
  mem: number;
  /** Đảo: giữ phần NGOÀI hình. */
  dao: boolean;
  /** Cỡ hình so với hộp lớp: 0.1..2. */
  co: number;
}
export const TEN_MAT_NA: Record<HinhMatNa, string> = { tron: 'Tròn / elip', 'chu-nhat': 'Chữ nhật bo', ngang: 'Dải ngang', doc: 'Dải dọc' };

export type HoaTron = 'screen' | 'multiply' | 'overlay' | 'soft-light' | 'lighten' | 'darken' | 'add' | 'difference' | 'color-dodge';
/** Tên hiển thị + tên ở ffmpeg (blend all_mode) + CSS mix-blend-mode / canvas composite. */
export const HOA_TRON: Record<HoaTron, { ten: string; ff: string; css: string }> = {
  screen: { ten: 'Sáng lên (screen)', ff: 'screen', css: 'screen' },
  add: { ten: 'Cộng sáng (add)', ff: 'addition', css: 'plus-lighter' },
  lighten: { ten: 'Lấy sáng hơn', ff: 'lighten', css: 'lighten' },
  'color-dodge': { ten: 'Rực màu (dodge)', ff: 'dodge', css: 'color-dodge' },
  overlay: { ten: 'Chồng (overlay)', ff: 'overlay', css: 'overlay' },
  'soft-light': { ten: 'Ánh dịu (soft light)', ff: 'softlight', css: 'soft-light' },
  multiply: { ten: 'Nhân tối (multiply)', ff: 'multiply', css: 'multiply' },
  darken: { ten: 'Lấy tối hơn', ff: 'darken', css: 'darken' },
  difference: { ten: 'Hiệu (difference)', ff: 'difference', css: 'difference' },
};

export function chuanHoaMatNa(v: unknown): MatNa | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Record<string, unknown>;
  if (!(typeof o.hinh === 'string' && o.hinh in TEN_MAT_NA)) return undefined;
  const so2 = (x: unknown, md: number, a: number, b: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : md);
  return { hinh: o.hinh as HinhMatNa, mem: so2(o.mem, 0.2, 0, 1), dao: o.dao === true, co: so2(o.co, 1, 0.1, 2) };
}

export interface LopChu extends LopGoc {
  loai: 'chu';
  noiDung: string;
  font: string;
  co: number;
  mau: string;
  dam: boolean;
  nghieng: boolean;
  canh: 'trai' | 'giua' | 'phai';
  vien: { bat: boolean; mau: string; day: number };
  nen: { bat: boolean; mau: string; doMo: number; bo: number };
  bong: boolean;
  /** Chữ động từng từ (kinetic / karaoke / gõ chữ). */
  chuDong?: ChuDong;
  /** Phát sáng 0..1 (quầng cùng màu chữ). */
  phatSang?: number;
  /** Chữ khối 3D: độ dày 0..1. */
  khoi3d?: number;
  /** Nghiêng phối cảnh quanh trục ngang −1..1 (như chữ nằm trên mặt phẳng). */
  phoiCanh?: number;
  /** Chữ 3D THẬT (three.js): khối đùn có chất liệu, ánh sáng, chuyển động. */
  baChieu?: BaChieu;
  /** Số chạy từ A tới B (nội dung chữ do đây sinh ra theo thời gian). */
  demSo?: DemSo;
  /** x là mép trái / phải của chữ thay vì tâm. */
  neo?: NeoChu;
}

export interface LopAnh extends LopGoc {
  loai: 'anh';
  /** Tên tệp trong `<mục>/tai-nguyen/` (app tự chép ảnh vào — không bao giờ là đường dẫn tuỳ ý). */
  tep: string;
  /** rộng / cao của ảnh gốc. */
  tiLe: number;
  bo: number;
  /** Lấy từ kho CT Studio (để gom ghi nguồn khi xuất). */
  khoId?: string;
  /** CHỈ lúc xuất (không lưu): ảnh động nhiều khung ⇒ chia khung phủ theo từng khung hình. */
  dong?: boolean;
  /** Logo 3D THẬT (three.js): đùn khối từ đường viền ảnh PNG / hình SVG. */
  baChieu?: BaChieu;
  /** Parallax 2.5D: bản đồ chiều sâu + máy quay ảo. */
  thiSai?: ThiSai;
  /** Hoạt hình Lottie (tệp `.json`): vẽ đúng khung theo giây của lớp. */
  lottie?: LopLottie;
  /** Mô hình 3D glTF (tệp `.glb`): xoay / lắc theo `baChieu`, hoạt hoạ glTF theo giây. */
  moHinh?: LopMoHinh;
}

export interface LopHinh extends LopGoc, HinhMoRong {
  loai: 'hinh';
  kieu: KieuHinh;
  /** Chiều cao / chiều cao khung. */
  cao: number;
  mau: string;
  doMoNen: number;
  mauVien: string;
  day: number;
  bo: number;
}

export interface LopNhan extends LopGoc {
  loai: 'nhan';
  kyTu: string;
  co: number;
}

export type Lop = LopChu | LopAnh | LopHinh | LopNhan;

/** Tách màu (chroma key): bỏ những điểm gần `mau`; `nguong` 0..1 (độ gần), `mem` 0..1 (viền mềm). */
export interface KhoaMau { mau: string; nguong: number; mem: number }

/**
 * Rãnh VIDEO PHỦ (B-roll / PiP / phông xanh): một khúc [a, b] (giây nguồn) của một video thư viện chồng lên rãnh chính
 * từ giây dựng `batDau`. Tiếng mặc định tắt — giọng ở rãnh chính vẫn chạy. Nằm dưới chữ/sticker, trên video chính,
 * và cùng chịu màu toàn bài.
 */
export interface VideoPhu {
  id: string;
  ten: string;
  /** '' = video chính, còn lại = mã mục thư viện. */
  nguon: string;
  a: number;
  b: number;
  batDau: number;
  /** 'phu' = phủ kín khung (B-roll, cắt cho vừa); 'khung' = khung nhỏ giữ tỉ lệ (PiP), rộng = `rong` × bề rộng khung. */
  vua: 'phu' | 'khung';
  x: number;
  y: number;
  rong: number;
  /** Bo góc (px khi cạnh ngắn khung = 1080), chỉ với 'khung'. */
  bo: number;
  amLuong: number;
  khoaMau: KhoaMau | null;
  an: boolean;
  /** Hình khung (chỉ với 'khung'): 'tron' = cắt vuông giữa rồi bo TRÒN (camera PiP của bản quay). Thiếu = chữ nhật (bo góc `bo`). */
  hinh?: 'tron';
  /** Viền của khung (chỉ với 'khung'): màu + độ dày px khi cạnh ngắn khung = 1080; nằm TRONG khung. */
  vien?: { mau: string; day: number };
  /** Mục kho nguồn (video stock B-roll) — để tự ghi nguồn / kiểm giấy phép khi xuất. */
  khoId?: string;
  /** Mặt nạ (J3, `shared/matNaClip.ts`): chỉ giữ phần video phủ nằm TRONG các vùng. */
  vungMatNa?: VungMatNa[];
  /** Khối chứa + vai gán riêng (J2). */
  khoi?: string;
  vai?: string;
}

export function chuanHoaVideoPhu(v: unknown, i: number): VideoPhu | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  const a = so(o.a, 0, 0, VO_HAN);
  const b = so(o.b, -1, 0, VO_HAN);
  if (b - a < 0.1 || typeof o.nguon !== 'string' || o.nguon.length > 300) return null;
  const k = (typeof o.khoaMau === 'object' && o.khoaMau ? o.khoaMau : null) as Record<string, unknown> | null;
  return {
    id: typeof o.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(o.id) ? o.id : `vp${i + 1}`,
    ten: chu(o.ten, '', 80),
    nguon: o.nguon,
    a,
    b,
    batDau: so(o.batDau, 0, 0, VO_HAN),
    vua: o.vua === 'khung' ? 'khung' : 'phu',
    x: so(o.x, 0.5, -0.5, 1.5),
    y: so(o.y, 0.5, -0.5, 1.5),
    rong: so(o.rong, 0.4, 0.05, 1),
    bo: so(o.bo, 0, 0, 300),
    amLuong: so(o.amLuong, 0, 0, 2),
    khoaMau: k ? { mau: mau(k.mau, '#00ff00'), nguong: so(k.nguong, 0.25, 0.01, 1), mem: so(k.mem, 0.1, 0, 1) } : null,
    an: bool(o.an, false),
    ...(o.hinh === 'tron' && o.vua === 'khung' ? { hinh: 'tron' as const } : {}),
    ...(() => {
      const vn = (typeof o.vien === 'object' && o.vien ? o.vien : null) as Record<string, unknown> | null;
      const day = vn ? so(vn.day, 0, 0, 60) : 0;
      return vn && day > 0 && o.vua === 'khung' ? { vien: { mau: mau(vn.mau, '#ffffff'), day } } : {};
    })(),
    ...(typeof o.khoId === 'string' && o.khoId && o.khoId.length <= 300 ? { khoId: o.khoId } : {}),
    ...(chuanHoaVungMatNa(o.vungMatNa, true) ? { vungMatNa: chuanHoaVungMatNa(o.vungMatNa, true)! } : {}),
    ...chuanHoaNhomMuc(o),
  };
}

/** Giây dựng kết thúc của một video phủ. */
export const hetVideoPhu = (v: VideoPhu): number => v.batDau + (v.b - v.a);

export interface KieuPhuDe {
  /** Đốt phụ đề cứng vào hình. */
  bat: boolean;
  nguon: 'vi' | 'goc' | 'ca-hai';
  font: string;
  co: number;
  mau: string;
  mauGoc: string;
  kieu: 'nen' | 'vien' | 'bong';
  viTri: 'duoi' | 'tren';
  /** Giữ phụ đề trong vùng an toàn của TikTok/Reels (khung dọc: tránh 12 % trên, 20 % dưới, 15 % phải). */
  vungAnToan?: boolean;
}

/**
 * Mốc đánh dấu trên dòng thời gian (giây nguồn). `tay` = người dùng bấm M; `beat`/`downbeat` dành cho đợt 2 (bắt
 * nhịp nhạc) — cùng một danh sách để điểm cắt "hít" vào cả hai như nhau.
 */
export interface DanhDau {
  t: number;
  loai: 'tay' | 'beat' | 'downbeat';
  ten: string;
  /** K2 — hiệu ứng nổ ra tại mốc này (punch zoom / rung / chớp / tách màu / glitch), `shared/hieuUng.ts`. */
  hu?: { kieu: KieuCu; manh: number };
}

/** Đoạn con (subclip) chọn ở màn xem nguồn: một khúc hay trong clip dài, có tên + sao để lọc. */
export interface DoanCon {
  id: string;
  a: number;
  b: number;
  ten: string;
  sao: number;
}

/** Một clip trên rãnh video chính. */
export interface Clip {
  id: string;
  /** '' = video chính của mục đang dựng; khác = mã mục thư viện khác. */
  nguon: string;
  /** Khúc dùng của nguồn (giây nguồn). */
  a: number;
  b: number;
  /** Âm lượng riêng của clip 0..2 (nhân với âm lượng chung). */
  amLuong: number;
  tat: boolean;
  /** Tiếng của clip: gốc, chỉ giọng hoặc chỉ nhạc (sau khi tách bằng demucs trên máy). Thiếu = gốc. */
  amNguon?: 'giong' | 'nhac';
  /** Tốc độ (0,1–8; thiếu = 1) và đường cong tốc độ (speed ramp). */
  toc?: number;
  duongCong?: DuongCong;
  /** J7 — đường cong tốc độ TỰ CHỈNH [[u 0..1 theo thứ tự phát, hệ số 0,1..8]…] (thắng `duongCong`), `shared/toc.ts`. */
  diemToc?: DiemToc[];
  /** J7 — clip là khúc [u0, u1] của đường cong mẹ (sau khi tách) ⇒ ramp không bị là phẳng. */
  cuaSo?: [number, number];
  /** J7 — tiếng khi đổi tốc độ: giữ cao độ (mặc định) · tắt đoạn đổi nhanh · tắt hẳn. */
  tiengToc?: TiengToc;
  /** J7 — chạy ngược; {a, b} = khúc nguồn của TỆP NGƯỢC đã dựng (tách clip ngược thì hai nửa dùng chung tệp). */
  nguoc?: { a: number; b: number };
  /** J7 — đóng băng khung: khung tại giây nguồn `a` đứng yên ngần này giây (0,1–30). */
  dongBang?: number;
  /** Chuyển cảnh VÀO clip này từ clip trước (thiếu = cắt thẳng). */
  chuyen?: ChuyenCanh;
  /** Máy quay ảo trên clip (Ken Burns): zoom / lia. */
  chuyenDong?: ChuyenDong;
  /** Xoá phông (tách người trên máy khi xuất): nền mờ / đen / trắng / phông xanh. */
  xoaPhong?: 'mo' | 'den' | 'trang' | 'xanh';
  /** Reframe theo người: vệt tâm [giây nguồn, cx, cy] (chuẩn 0..1 của khung nguồn) — vùng cắt chạy theo. */
  theo?: Array<[number, number, number]>;
  /** Tự zoom theo con trỏ (I6b, `shared/tuZoom.ts`): khoá [giây nguồn, z, cx, cy] — có thì `theo` không dùng. */
  tuZoom?: DiemZoom[];
  /** Chống rung (deshake) khi xuất. */
  onDinh?: boolean;
  /** Slow-mo mượt: nội suy khung (minterpolate) khi clip chậm hơn 1×. */
  noiSuy?: boolean;
  /** Keyframe âm lượng (J5, shared/mixer.ts): [giây kể từ ĐẦU clip trên timeline, dB] — nhân thêm vào âm lượng clip. */
  kfAm?: DiemAm[];
  /** Khối chứa + vai TIẾNG gán riêng (J2; mặc định Thoại). */
  khoi?: string;
  vai?: string;
  /** Lớp chỉnh màu của clip (J6, shared/mauLop.ts) — áp TRƯỚC lớp của dự án. */
  mauLop?: LopMau[];
  /** Look RIÊNG của clip (K1) — ghi đè look dự án trên khúc của clip này; look "không tác dụng" = cố ý không look. Thiếu = theo dự án. */
  look?: Look;
  /** Vùng mặt nạ + hiệu ứng trong vùng (J3, `shared/matNaClip.ts`): làm mờ mặt / biển số, chỉnh màu trong vùng, roto vật nằm trước chữ. */
  vungMatNa?: VungMatNa[];
  /** Làm nét / khử nhiễu / siêu nét AI của clip (K3, `shared/netClip.ts`) — lọc ở cỡ nguồn, xem trước = bản xuất. */
  net?: NetClip;
}

/** Chuyển cảnh: `xfade:<tên>` (bộ lọc xfade của ffmpeg) hoặc kiểu dựng sẵn whip/zoom/spin/glitch…; dài 0,1–2 s. */
export interface ChuyenCanh { kieu: string; dai: number }
export type ChuyenDong = 'zoom-vao' | 'zoom-ra' | 'lia-trai' | 'lia-phai' | 'lia-len' | 'lia-xuong';
export const CHUYEN_DONG: ChuyenDong[] = ['zoom-vao', 'zoom-ra', 'lia-trai', 'lia-phai', 'lia-len', 'lia-xuong'];
export const TEN_CHUYEN_DONG: Record<ChuyenDong, string> = {
  'zoom-vao': 'Zoom chậm vào', 'zoom-ra': 'Zoom chậm ra', 'lia-trai': 'Lia sang trái', 'lia-phai': 'Lia sang phải', 'lia-len': 'Lia lên', 'lia-xuong': 'Lia xuống',
};

/** Âm thanh phụ (nhạc nền, hiệu ứng âm thanh) lấy từ kho — đặt theo thời gian dựng. */
export interface AmPhu {
  id: string;
  khoId: string;
  /** Đường dẫn tương đối trong thư mục kho. */
  tep: string;
  ten: string;
  /** Nhạc nền (rãnh nhạc) hay hiệu ứng (rãnh SFX). */
  kieu: 'nhac' | 'sfx';
  batDau: number;
  ketThuc: number;
  /** Bắt đầu phát từ giây này của tệp. */
  a: number;
  /** Độ dài tệp (để lặp / giới hạn khi không lặp). */
  thoiLuongTep: number;
  lapLai: boolean;
  /** Âm lượng người chỉnh, 0..2 — áp SAU khi đã chuẩn hoá về −16 LUFS theo `lufs`. */
  amLuong: number;
  lufs: number | null;
  moVao: number;
  moRa: number;
  /** Keyframe âm lượng (J5): [giây kể từ `batDau`, dB] — đường rubber-band trên timeline. */
  kfAm?: DiemAm[];
  /** K5 — đường DUCKING TỰ ĐỘNG (cùng hệ toạ độ với kfAm), do lệnh duckingNhac viết / xoá; CỘNG dB với kfAm khi dựng tiếng
   *  (`kfHieuLuc` ở shared/mixer.ts). Tách riêng để chạy lại / tắt ducking không bao giờ đụng keyframe tay. */
  kfTuDong?: DiemAm[];
  /** Khối chứa + vai gán riêng (J2). */
  khoi?: string;
  vai?: string;
}

export interface DuAn {
  phienBan: 2;
  chuoi: Clip[];
  /** Mốc đặt ở màn xem nguồn (giây nguồn của video chính). */
  mocNguon: number[];
  /** khuNhieu = khử ồn tiếng clip; giamNhacKhiNoi = nhạc nền tự lùi khi có tiếng nói; chuanHoa = cả bản về −14 LUFS. */
  /** lamSach = "Làm sạch tiếng thu" (I3, shared/lamSachThu.ts) — bật thì THAY khuNhieu + lamRoGiong ở bản xuất. */
  amThanh: { ranh: RanhAm; amLuong: number; khuNhieu: boolean; giamNhacKhiNoi: boolean; chuanHoa: boolean; lamRoGiong?: boolean; lamSach?: LamSachThu; /** Mixer (J5, shared/mixer.ts): dải kênh giọng / nhạc / hiệu ứng + master. Thiếu = không xử lý gì thêm. */ mixer?: Mixer; /** K5: cấu hình ducking keyframe đang BẬT (lệnh duckingNhac ghi, tat xoá) — có thì sửa clip / nhạc / SFX ⇒ tự chạy lại ducking (`shared/duckingTuDong.ts`). */ ducking?: CauHinhDucking };
  lop: Lop[];
  amPhu: AmPhu[];
  videoPhu: VideoPhu[];
  danhDau: DanhDau[];
  doanCon: DoanCon[];
  phuDe: KieuPhuDe;
  anhBia: { bat: boolean; t: number };
  xuat: { chatLuong: ChatLuong; kemPhuDeMem: boolean; khung: KhungXuat; cachVua: CachVua; reX: number; reY: number };
  /** Màu toàn bài (lớp điều chỉnh): LUT kho, chỉnh cơ bản, hạt phim, tối viền, lớp phủ kho. */
  mau: MauToanBai;
  /** Hiệu ứng trên mốc nhịp (punch zoom, rung, chớp, tách RGB). */
  hieuUngNhip: HieuUngNhip;
  /** Look điện ảnh toàn bài (K1, shared/look.ts): LUT + hạt + halation/bloom + tối viền + quang sai + khung đen. Thiếu = không. */
  look?: Look;
  /** Lớp chỉnh màu của dự án (J6, shared/mauLop.ts) — nối tiếp SAU lớp riêng của từng clip, trước look. */
  mauLop?: LopMau[];
  /** Tiếng thay (đồng bộ theo sóng âm): clip của nguồn `nguon` phát tiếng của mục `muc` — điện thoại quay hình + mic rời thu tiếng. */
  tiengThay?: TiengThay[];
  /** Multicam (J1, `shared/multicam.ts`): góc 1 = nguồn rãnh chính, góc 2..4 khớp giờ theo sóng âm + điểm chuyển góc. */
  multicam?: Multicam;
  /** Khối (compound clip, J2): định nghĩa tên + lồng nhau; thành viên là mục mang `khoi` = id. Xem `shared/khoi.ts`. */
  khoi?: Khoi[];
  /** Vai (roles, J2): vai riêng, vai tắt / thu gọn, vai mặc định theo loại mục. Xem `shared/vai.ts`. */
  vai?: CauHinhVai;
  /**
   * Liên kết rãnh chính ↔ lớp phủ / video phủ / âm thanh phụ / mốc (21/12). Thiếu = BẬT (ripple: cắt / chèn / đổi tốc độ
   * clip thì mọi thứ phía sau dồn theo, thứ nằm trong clip đi theo nội dung). `false` = TỰ DO: chỉ rãnh chính đổi, mọi thứ
   * khác đứng yên ở giây dựng cũ — lớp vượt cuối bản dựng được GIỮ (không xuất) và tự hiện lại khi bản dựng đủ dài.
   */
  lienKet?: false;
  capNhat: string;
}

/**
 * Mọi clip (rãnh chính) của nguồn `nguon` lấy TIẾNG từ mục thư viện `muc` thay cho tiếng của chính video: giây `t` của
 * nguồn ⇒ giây `lech + toc · t` của tệp tiếng (kết quả "Đồng bộ nguồn", `shared/dongBo.ts`). Âm lượng / tắt tiếng của clip
 * vẫn áp như thường; clip đang dùng tiếng tách (giọng/nhạc) thì giữ tiếng tách.
 */
export interface TiengThay { nguon: string; muc: string; lech: number; toc: number }

export function chuanHoaTiengThay(v: unknown): TiengThay[] {
  if (!Array.isArray(v)) return [];
  const ra: TiengThay[] = [];
  for (const x of v.slice(0, 50)) {
    if (typeof x !== 'object' || !x) continue;
    const o = x as Record<string, unknown>;
    if (!laNguonClip(o.nguon) || !laNguonClip(o.muc) || o.muc === o.nguon || ra.some((r) => r.nguon === o.nguon)) continue;
    ra.push({ nguon: o.nguon, muc: o.muc, lech: so(o.lech, 0, -3600, 3600), toc: so(o.toc, 1, 0.98, 1.02) });
  }
  return ra;
}

export const FONT_CHU = ['Be Vietnam Pro', 'Helvetica Neue', 'Arial', 'Avenir Next', 'Georgia', 'Times New Roman', 'Futura', 'Menlo', 'Impact'] as const;

export const NHAN_DAN = ['⭐', '🔥', '✅', '❌', '⚠️', '💡', '📌', '👉', '🎯', '🚀', '❤️', '👍', '🤔', '📝', '🔔', '🎉', '⏱️', '🧠'] as const;

/** Dự án mới; biết thời lượng video chính thì rãnh video có sẵn một clip cả video. */
export function duAnMoi(thoiLuongChinh = 0): DuAn {
  return {
    phienBan: 2,
    chuoi: thoiLuongChinh > 0 ? [{ id: 'c1', nguon: '', a: 0, b: thoiLuongChinh, amLuong: 1, tat: false }] : [],
    mocNguon: [],
    amThanh: { ranh: 'vi', amLuong: 1, khuNhieu: false, giamNhacKhiNoi: true, chuanHoa: false },
    lop: [],
    amPhu: [],
    videoPhu: [],
    danhDau: [],
    doanCon: [],
    phuDe: { bat: false, nguon: 'vi', font: 'Be Vietnam Pro', co: 46, mau: '#ffffff', mauGoc: '#f3c26b', kieu: 'nen', viTri: 'duoi' },
    anhBia: { bat: false, t: 3 },
    xuat: { chatLuong: '1080p', kemPhuDeMem: true, khung: 'goc', cachVua: 'cat', reX: 0.5, reY: 0.5 },
    mau: { ...MAU_MAC_DINH },
    hieuUngNhip: { ...NHIP_MAC_DINH },
    capNhat: new Date(0).toISOString(),
  };
}

// ── Chuẩn hoá (main kiểm mọi thứ renderer gửi) ─────────────────────────────────

const so = (v: unknown, md: number, min: number, max: number): number =>
  (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : md);
const chu = (v: unknown, md: string, max = 200): string => (typeof v === 'string' ? v.replace(/\u0000/g, '').slice(0, max) : md);
const bool = (v: unknown, md: boolean): boolean => (typeof v === 'boolean' ? v : md);
const mot = <T extends string>(v: unknown, ds: readonly T[], md: T): T => (ds.includes(v as T) ? (v as T) : md);
export const laMau = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const mau = (v: unknown, md: string): string => (laMau(v) ? v.toLowerCase() : md);
/** Font: danh sách sẵn có của máy, hoặc tên họ font trong kho CT Studio (renderer nạp tệp .ttf từ kho). */
const font = (v: unknown): string => (typeof v === 'string' && ((FONT_CHU as readonly string[]).includes(v) || /^[A-Za-z0-9][A-Za-z0-9 ]{0,39}$/.test(v)) ? v : 'Be Vietnam Pro');
const EM: Em[] = ['tuyen', 'vao', 'ra', 'vao-ra', 'nay', 'giu'];
const VAO: KieuVao[] = ['khong', 'mo', 'phong', 'thu', 'truot-len', 'truot-xuong', 'truot-trai', 'truot-phai', 'nhoe', 'nay', 'xoay'];

export function chuanHoaKhoa(v: unknown): KhoaHinh[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const ra = v.slice(0, 200).flatMap((x) => {
    if (typeof x !== 'object' || !x) return [];
    const o = x as Record<string, unknown>;
    if (typeof o.t !== 'number' || !Number.isFinite(o.t)) return [];
    // Mỗi trường số tuỳ chọn (J4): khoá chỉ vẽ dần thì không khung hoá vị trí. Khoá không có trường nào ⇒ đủ trường biến hình như cũ.
    const gioiHan: Record<string, [number, number, number]> = { x: [0.5, -1, 2], y: [0.5, -1, 2], tiLe: [1, 0.01, 20], xoay: [0, -3600, 3600], doMo: [1, 0, 1], rong: [0.2, 0.01, 2], cao: [0.2, 0.005, 2], day: [6, 0, 80], doMoNen: [1, 0, 1], veTu: [0, 0, 1], veDen: [1, 0, 1] };
    const coTruong = Object.keys(gioiHan).filter((f) => typeof o[f] === 'number' && Number.isFinite(o[f]));
    const ds = coTruong.length ? coTruong : ['x', 'y', 'tiLe', 'xoay', 'doMo'];
    const k: KhoaHinh = { t: so(o.t, 0, 0, VO_HAN), em: mot(o.em, EM, 'vao-ra') };
    for (const f of ds) (k as unknown as Record<string, number>)[f] = so(o[f], ...gioiHan[f]);
    return [k];
  }).sort((a, b) => a.t - b.t);
  const gon = ra.filter((k, i) => i === 0 || k.t - ra[i - 1].t > 1e-3);
  return gon.length ? gon : undefined;
}

function chuanHoaHoatHinh(v: unknown): HoatHinh | undefined {
  if (typeof v !== 'object' || !v) return undefined;
  const o = v as Record<string, unknown>;
  const h = { vao: mot(o.vao, VAO, 'khong'), ra: mot(o.ra, VAO, 'khong'), daiVao: so(o.daiVao, 0.5, 0.05, 10), daiRa: so(o.daiRa, 0.5, 0.05, 10) };
  return h.vao === 'khong' && h.ra === 'khong' ? undefined : h;
}

function chuanHoaChuDong(v: unknown): ChuDong | undefined {
  if (typeof v !== 'object' || !v) return undefined;
  const o = v as Record<string, unknown>;
  return {
    kieu: mot(o.kieu, ['tung-tu', 'karaoke', 'go-chu', 'nay-tu', 'pop-tu', 'zoom-tu'] as const, 'tung-tu'),
    tu: Array.isArray(o.tu) ? o.tu.slice(0, 500).filter((x): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0).map((x) => Math.min(VO_HAN, x)) : [],
    daiTu: so(o.daiTu, 0.35, 0.02, 5),
    mauTu: Array.isArray(o.mauTu) ? o.mauTu.slice(0, 80).filter((x): x is string => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x)) : [],
    nhoe: bool(o.nhoe, true),
    ...chuanHoaNhanTu(o),
  };
}
/** K4 — từ nhấn của chữ động (chỉ số từ, màu, hệ số phóng). */
function chuanHoaNhanTu(o: Record<string, unknown>): Pick<ChuDong, 'nhan' | 'mauNhan' | 'phongNhan'> {
  const nhan = Array.isArray(o.nhan) ? [...new Set(o.nhan.slice(0, 500).filter((x): x is number => Number.isInteger(x) && x >= 0 && x < 2000))] : [];
  if (!nhan.length) return {};
  return { nhan, ...(laMau(o.mauNhan) ? { mauNhan: o.mauNhan } : {}), phongNhan: so(o.phongNhan, 1.25, 1, 2) };
}
/** Tên tệp tài nguyên: chỉ `<hex>.<đuôi ảnh>` do main tự đặt. */
export const laTenTaiNguyen = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{8,64}\.(png|jpe?g|webp|svg|json|glb)$/i.test(v);

const VO_HAN = 24 * 3600;

export function chuanHoaAmPhu(v: unknown, i: number): AmPhu | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if (!laDuongKho(o.tep) || typeof o.khoId !== 'string' || !o.khoId) return null;
  const batDau = so(o.batDau, 0, 0, VO_HAN);
  const thoiLuongTep = so(o.thoiLuongTep, 0, 0, VO_HAN);
  const lapLai = bool(o.lapLai, false);
  const a = so(o.a, 0, 0, Math.max(0, thoiLuongTep - 0.1));
  let ketThuc = Math.max(batDau + 0.1, so(o.ketThuc, batDau + (thoiLuongTep - a || 5), 0, VO_HAN));
  if (!lapLai && thoiLuongTep > 0) ketThuc = Math.min(ketThuc, batDau + Math.max(0.1, thoiLuongTep - a));
  return {
    id: typeof o.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(o.id) ? o.id : `am${i + 1}`,
    khoId: o.khoId.slice(0, 300),
    tep: o.tep,
    ten: chu(o.ten, '', 120),
    kieu: mot(o.kieu, ['nhac', 'sfx'] as const, 'nhac'),
    batDau, ketThuc, a, thoiLuongTep, lapLai,
    amLuong: so(o.amLuong, 1, 0, 2),
    lufs: typeof o.lufs === 'number' && Number.isFinite(o.lufs) ? Math.max(-70, Math.min(0, o.lufs)) : null,
    moVao: so(o.moVao, 0, 0, 30),
    moRa: so(o.moRa, 0, 0, 30),
    ...(chuanHoaKfAm(o.kfAm) ? { kfAm: chuanHoaKfAm(o.kfAm)! } : {}),
    ...(chuanHoaKfAm(o.kfTuDong) ? { kfTuDong: chuanHoaKfAm(o.kfTuDong)! } : {}),
    ...chuanHoaNhomMuc(o),
  };
}

/** 3D / đếm số / neo của lớp chữ; lớp đếm số thì `noiDung` luôn là SỐ CUỐI (tên lớp, ô chọn, bản tĩnh đều đúng). */
function moRongChuLop(o: Record<string, unknown>, dai: number): ReturnType<typeof moRongChu> & { noiDung?: string } {
  const m = moRongChu(o);
  return m.demSo ? { ...m, noiDung: chuDemSo(m.demSo, Infinity, dai) } : m;
}

/** Trường mở rộng của lớp ảnh theo ĐUÔI TỆP: `.json` = Lottie, `.glb` = mô hình 3D (luôn có tư thế `baChieu`), còn lại = ảnh. */
function moRongAnhLop(o: Record<string, unknown>, tep: string): { baChieu?: BaChieu; thiSai?: ThiSai; lottie?: LopLottie; moHinh?: LopMoHinh } {
  if (laTepLottie(tep)) return { lottie: chuanHoaLottie(o.lottie) };
  if (laTepMoHinh(tep)) return { moHinh: chuanHoaMoHinh(o.moHinh), baChieu: chuanHoaBaChieu(o.baChieu) ?? { ...BA_CHIEU_MAC_DINH, dong: 'xoay' } };
  return moRongAnh(o);
}

export function chuanHoaLop(v: unknown, i: number): Lop | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  const batDau = so(o.batDau, 0, 0, VO_HAN);
  const goc: LopGoc = {
    id: typeof o.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(o.id) ? o.id : `lop${i}`,
    ten: chu(o.ten, '', 80),
    batDau,
    ketThuc: Math.max(batDau + 0.1, so(o.ketThuc, batDau + 5, 0, VO_HAN)),
    x: so(o.x, 0.5, -0.5, 1.5),
    y: so(o.y, 0.5, -0.5, 1.5),
    // Trần 4 (không phải 2): lớp tối VUÔNG theo pixel của tiêu điểm cần cạnh dài 2× cạnh dài khung = 3,56 ở trục ngắn (K4b).
    rong: so(o.rong, 0.2, 0.01, 4),
    doMo: so(o.doMo, 1, 0, 1),
    xoay: so(o.xoay, 0, -180, 180),
    an: bool(o.an, false),
  };
  const khoa = chuanHoaKhoa(o.khoa);
  if (khoa) goc.khoa = khoa;
  const hh = chuanHoaHoatHinh(o.hoatHinh);
  if (hh) goc.hoatHinh = hh;
  if (o.sauNguoi === true) goc.sauNguoi = true;
  const mn = chuanHoaMatNa(o.matNa);
  if (mn) goc.matNa = mn;
  if (typeof o.hoaTron === 'string' && o.hoaTron in HOA_TRON) goc.hoaTron = o.hoaTron as HoaTron;
  const bt = chuanHoaBieuThuc(o.bieuThuc);
  if (bt) goc.bieuThuc = bt;
  const dl = chuanHoaDanLai(o.danLai);
  if (dl) goc.danLai = dl;
  Object.assign(goc, chuanHoaNhomMuc(o));
  const nen = (typeof o.nen === 'object' && o.nen ? o.nen : {}) as Record<string, unknown>;
  const vien = (typeof o.vien === 'object' && o.vien ? o.vien : {}) as Record<string, unknown>;
  switch (o.loai) {
    case 'chu':
      return {
        ...goc, loai: 'chu',
        noiDung: chu(o.noiDung, 'Chữ', 2000),
        font: font(o.font),
        co: so(o.co, 64, 8, 400),
        mau: mau(o.mau, '#ffffff'),
        dam: bool(o.dam, true),
        nghieng: bool(o.nghieng, false),
        canh: mot(o.canh, ['trai', 'giua', 'phai'] as const, 'giua'),
        vien: { bat: bool(vien.bat, false), mau: mau(vien.mau, '#000000'), day: so(vien.day, 4, 0, 40) },
        nen: { bat: bool(nen.bat, false), mau: mau(nen.mau, '#000000'), doMo: so(nen.doMo, 0.6, 0, 1), bo: so(nen.bo, 12, 0, 200) },
        bong: bool(o.bong, true),
        ...(chuanHoaChuDong(o.chuDong) ? { chuDong: chuanHoaChuDong(o.chuDong) } : {}),
        ...(so(o.phatSang, 0, 0, 1) > 0 ? { phatSang: so(o.phatSang, 0, 0, 1) } : {}),
        ...(so(o.khoi3d, 0, 0, 1) > 0 ? { khoi3d: so(o.khoi3d, 0, 0, 1) } : {}),
        ...(so(o.phoiCanh, 0, -1, 1) !== 0 ? { phoiCanh: so(o.phoiCanh, 0, -1, 1) } : {}),
        ...moRongChuLop(o, goc.ketThuc - goc.batDau),
      };
    case 'anh':
      if (!laTenTaiNguyen(o.tep)) return null;
      return { ...goc, loai: 'anh', tep: o.tep, tiLe: so(o.tiLe, 1, 0.05, 20), bo: so(o.bo, 0, 0, 500), ...(typeof o.khoId === 'string' && o.khoId ? { khoId: o.khoId.slice(0, 300) } : {}), ...moRongAnhLop(o, o.tep) };
    case 'hinh': {
      const kieu = mot(o.kieu, KIEU_HINH, 'khung');
      return {
        ...goc, loai: 'hinh',
        kieu,
        cao: so(o.cao, 0.2, 0.005, 4),
        mau: mau(o.mau, '#22d3e6'),
        doMoNen: so(o.doMoNen, 1, 0, 1),
        mauVien: mau(o.mauVien, '#22d3e6'),
        day: so(o.day, 6, 0, 80),
        bo: so(o.bo, 12, 0, 500),
        ...chuanHoaHinhMoRong(o, kieu),
      };
    }
    case 'nhan': {
      const k = chu(o.kyTu, '⭐', 16);
      return { ...goc, loai: 'nhan', kyTu: k || '⭐', co: so(o.co, 120, 12, 800) };
    }
    default:
      return null;
  }
}

/** Mã mục thư viện làm nguồn clip: '' hoặc tên thư mục con hợp lệ (không '/', '\\', '..'). */
export const laNguonClip = (v: unknown): v is string =>
  typeof v === 'string' && v.length <= 255 && !/[\\/\u0000]/.test(v) && v !== '.' && v !== '..';

const CHE_DO: CheDoHoaTron[] = ['normal', 'screen', 'overlay', 'softlight', 'multiply', 'addition', 'lighten', 'darken'];

export function chuanHoaMau(v: unknown): MauToanBai {
  const o = (typeof v === 'object' && v ? v : {}) as Record<string, unknown>;
  const lp = (typeof o.lopPhu === 'object' && o.lopPhu ? o.lopPhu : null) as Record<string, unknown> | null;
  return {
    lut: laDuongKho(o.lut) && /\.cube$/i.test(o.lut as string) ? (o.lut as string) : null,
    lutTen: chu(o.lutTen, '', 80),
    lutManh: so(o.lutManh, 1, 0, 1),
    sang: so(o.sang, 0, -1, 1), tuongPhan: so(o.tuongPhan, 0, -1, 1), baoHoa: so(o.baoHoa, 0, -1, 1), nhietDo: so(o.nhietDo, 0, -1, 1),
    hat: so(o.hat, 0, 0, 1), toiVien: so(o.toiVien, 0, 0, 1),
    lopPhu: lp && laDuongKho(lp.tep) ? { tep: lp.tep as string, ten: chu(lp.ten, '', 80), cheDo: mot(lp.cheDo, CHE_DO, 'overlay'), doMo: so(lp.doMo, 0.5, 0, 1) } : null,
    ...chuanHoaMauNangCao(o),
  };
}

/** Phần màu nâng cao (bánh xe, curves, HSL, làm mịn da) — chỉ ghi khi khác mặc định. */
function chuanHoaMauNangCao(o: Record<string, unknown>): Partial<MauToanBai> {
  const ra: Partial<MauToanBai> = {};
  const ba = (v: unknown): [number, number, number] => (Array.isArray(v) ? [so(v[0], 0, -1, 1), so(v[1], 0, -1, 1), so(v[2], 0, -1, 1)] : [0, 0, 0]);
  const bx = typeof o.banhXe === 'object' && o.banhXe ? o.banhXe as Record<string, unknown> : null;
  if (bx) { const x = { toi: ba(bx.toi), trung: ba(bx.trung), sang: ba(bx.sang) }; if ([...x.toi, ...x.trung, ...x.sang].some((y) => y)) ra.banhXe = x; }
  if (Array.isArray(o.duongCong)) {
    const d = o.duongCong.filter((p): p is [number, number] => Array.isArray(p) && typeof p[0] === 'number' && typeof p[1] === 'number').slice(0, 12)
      .map(([a, b]) => [so(a, 0, 0, 1), so(b, 0, 0, 1)] as [number, number]).sort((p, q) => p[0] - q[0])
      .filter((p, i, ds) => i === 0 || p[0] - ds[i - 1][0] > 1e-3);
    if (d.length >= 2 && !d.every(([a, b]) => Math.abs(a - b) < 1e-3)) ra.duongCong = d;
  }
  if (typeof o.hsl === 'object' && o.hsl) {
    const h: NonNullable<MauToanBai['hsl']> = {};
    for (const k of Object.keys(DAI_MAU) as DaiMau[]) {
      const v = (o.hsl as Record<string, unknown>)[k] as Record<string, unknown> | undefined;
      if (!v || typeof v !== 'object') continue;
      const x = { sac: so(v.sac, 0, -180, 180), bao: so(v.bao, 0, -1, 1), sang: so(v.sang, 0, -1, 1) };
      if (x.sac || x.bao || x.sang) h[k] = x;
    }
    if (Object.keys(h).length) ra.hsl = h;
  }
  const lm = so(o.lamMin, 0, 0, 1);
  if (lm > 0) ra.lamMin = lm;
  return ra;
}

export function chuanHoaNhip(v: unknown): HieuUngNhip {
  const o = (typeof v === 'object' && v ? v : {}) as Record<string, unknown>;
  const nhoe = so(o.nhoe, 0, 0, 1);
  return { theo: mot(o.theo, ['beat', 'downbeat'] as const, 'downbeat'), punch: so(o.punch, 0, 0, 1), rung: so(o.rung, 0, 0, 1), chop: so(o.chop, 0, 0, 1), rgb: so(o.rgb, 0, 0, 1), ...(nhoe > 0 ? { nhoe, ...(o.nhoeTatCa === true ? { nhoeTatCa: true } : {}) } : {}) };
}

export function chuanHoaTheo(v: unknown): Array<[number, number, number]> | undefined {
  if (!Array.isArray(v)) return undefined;
  const ra = v.slice(0, 4000).filter((x): x is [number, number, number] => Array.isArray(x) && x.length === 3 && x.every((y) => typeof y === 'number' && Number.isFinite(y)))
    .map((x) => [Math.max(0, x[0]), Math.min(1, Math.max(0, x[1])), Math.min(1, Math.max(0, x[2]))] as [number, number, number])
    .sort((a, b) => a[0] - b[0]);
  return ra.length ? ra : undefined;
}

export function chuanHoaChuyen(v: unknown): ChuyenCanh | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if (typeof o.kieu !== 'string' || !/^[a-z0-9:_-]{2,60}$/i.test(o.kieu)) return null;
  return { kieu: o.kieu, dai: so(o.dai, 0.5, 0.1, 2) };
}

function chuanHoaClip(v: unknown, i: number): Clip | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if (!laNguonClip(o.nguon ?? '')) return null;
  const a = so(o.a, -1, 0, VO_HAN);
  const b = so(o.b, -1, 0, VO_HAN);
  if (a < 0 || b - a < 0.05) return null;
  return {
    id: typeof o.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(o.id) ? o.id : `c${i + 1}`,
    nguon: (o.nguon as string | undefined) ?? '',
    a, b,
    amLuong: so(o.amLuong, 1, 0, 2),
    tat: bool(o.tat, false),
    ...(o.amNguon === 'giong' || o.amNguon === 'nhac' ? { amNguon: o.amNguon } : {}),
    ...(typeof o.toc === 'number' && Number.isFinite(o.toc) && o.toc !== 1 ? { toc: Math.max(TOC_MIN, Math.min(TOC_MAX, o.toc)) } : {}),
    ...(typeof o.duongCong === 'string' && o.duongCong in TEN_DUONG_CONG && o.duongCong !== 'deu' ? { duongCong: o.duongCong as DuongCong } : {}),
    ...chuanHoaJ7(o, a, b),
    ...(chuanHoaChuyen(o.chuyen) ? { chuyen: chuanHoaChuyen(o.chuyen)! } : {}),
    ...(typeof o.chuyenDong === 'string' && (CHUYEN_DONG as string[]).includes(o.chuyenDong) ? { chuyenDong: o.chuyenDong as ChuyenDong } : {}),
    ...(['mo', 'den', 'trang', 'xanh'].includes(o.xoaPhong as string) ? { xoaPhong: o.xoaPhong as 'mo' } : {}),
    ...(o.onDinh === true ? { onDinh: true } : {}),
    ...(o.noiSuy === true ? { noiSuy: true } : {}),
    ...(chuanHoaKfAm(o.kfAm) ? { kfAm: chuanHoaKfAm(o.kfAm)! } : {}),
    ...(chuanHoaLook(o.look) ? { look: chuanHoaLook(o.look)! } : {}),
    ...(chuanHoaDsLopMau(o.mauLop) ? { mauLop: chuanHoaDsLopMau(o.mauLop)! } : {}),
    ...(chuanHoaTheo(o.theo) ? { theo: chuanHoaTheo(o.theo) } : {}),
    ...(chuanHoaTuZoom(o.tuZoom) ? { tuZoom: chuanHoaTuZoom(o.tuZoom)! } : {}),
    ...(chuanHoaVungMatNa(o.vungMatNa) ? { vungMatNa: chuanHoaVungMatNa(o.vungMatNa)! } : {}),
    ...(chuanHoaNet(o.net) ? { net: chuanHoaNet(o.net)! } : {}),
    ...chuanHoaNhomMuc(o),
  };
}

/** Trường J7 của clip (đường cong tự chỉnh, cửa sổ, tiếng khi đổi tốc độ, chạy ngược, đóng băng). */
function chuanHoaJ7(o: Record<string, unknown>, a: number, b: number): Partial<Clip> {
  const ra: Partial<Clip> = {};
  const db = typeof o.dongBang === 'number' && Number.isFinite(o.dongBang) && o.dongBang >= 0.05 ? Math.min(DONG_BANG_MAX, o.dongBang) : 0;
  if (db) { ra.dongBang = Math.round(db * 1000) / 1000; return ra; }
  const dt = chuanHoaDiemToc(o.diemToc);
  if (dt && !dt.every((p) => Math.abs(p[1] - 1) < 1e-3)) ra.diemToc = dt;
  if (Array.isArray(o.cuaSo) && typeof o.cuaSo[0] === 'number' && typeof o.cuaSo[1] === 'number') {
    const u0 = Math.max(0, Math.min(1, o.cuaSo[0]));
    const u1 = Math.max(0, Math.min(1, o.cuaSo[1]));
    if (u1 - u0 > 1e-6 && (u0 > 1e-6 || u1 < 1 - 1e-6)) ra.cuaSo = [u0, u1];
  }
  if (o.tiengToc === 'tat-nhanh' || o.tiengToc === 'tat') ra.tiengToc = o.tiengToc;
  const ng = (typeof o.nguoc === 'object' && o.nguoc ? o.nguoc : null) as Record<string, unknown> | null;
  if (ng && typeof ng.a === 'number' && typeof ng.b === 'number' && Number.isFinite(ng.a) && Number.isFinite(ng.b) && ng.b - ng.a >= 0.05) {
    ra.nguoc = { a: Math.max(0, ng.a), b: ng.b };
  } else if (o.nguoc === true) ra.nguoc = { a, b };
  return ra;
}

/** Giây nguồn (v1) ⇒ giây dựng: rơi vào phần đã cắt thì về đầu đoạn giữ kế tiếp. */
function nguonSangDung(t: number, giu: Doan[]): number {
  let truoc = 0;
  for (const d of giu) {
    if (t < d.a) return truoc;
    if (t < d.b) return truoc + (t - d.a);
    truoc += d.b - d.a;
  }
  return truoc;
}

/**
 * Dữ liệu bất kỳ ⇒ DuAn v2 hợp lệ (giá trị lạ về mặc định; tối đa 200 lớp, 1000 clip). Dự án v1 được chuyển:
 * phần giữ lại ⇒ các clip, mốc thời gian nguồn ⇒ thời gian dựng. `thoiLuongChinh` (giây) để biết "tới hết video"
 * của v1 dài bao nhiêu — không biết thì để rất lớn, nơi dùng sẽ kẹp theo độ dài thật của nguồn.
 */
export function chuanHoaDuAn(v: unknown, thoiLuongChinh = 0): DuAn {
  const md = duAnMoi();
  if (typeof v !== 'object' || v === null) return md;
  const o = v as Record<string, unknown>;
  const am = (typeof o.amThanh === 'object' && o.amThanh ? o.amThanh : {}) as Record<string, unknown>;
  const pd = (typeof o.phuDe === 'object' && o.phuDe ? o.phuDe : {}) as Record<string, unknown>;
  const bia = (typeof o.anhBia === 'object' && o.anhBia ? o.anhBia : {}) as Record<string, unknown>;
  const xuat = (typeof o.xuat === 'object' && o.xuat ? o.xuat : {}) as Record<string, unknown>;
  let lop = Array.isArray(o.lop) ? o.lop.slice(0, 200).map(chuanHoaLop).filter((l): l is Lop => !!l) : [];
  let danhDau: DanhDau[] = Array.isArray(o.danhDau)
    ? o.danhDau.slice(0, 5000).flatMap((d) => {
      if (typeof d !== 'object' || d === null) return [];
      const x = d as Record<string, unknown>;
      const t = so(x.t, -1, 0, VO_HAN);
      const hu = typeof x.hu === 'object' && x.hu && KIEU_CU.includes((x.hu as { kieu: KieuCu }).kieu) ? { kieu: (x.hu as { kieu: KieuCu }).kieu, manh: so((x.hu as { manh: unknown }).manh, 0.7, 0.05, 1) } : null;
      return t >= 0 ? [{ t, loai: mot(x.loai, ['tay', 'beat', 'downbeat'] as const, 'tay'), ten: chu(x.ten, '', 80), ...(hu ? { hu } : {}) }] : [];
    })
    : [];
  let tBia = so(bia.t, 3, 0, VO_HAN);
  let chuoi: Clip[];
  if (Array.isArray(o.chuoi)) {
    chuoi = o.chuoi.slice(0, 1000).map(chuanHoaClip).filter((c): c is Clip => !!c);
    const daCo = new Set<string>();
    chuoi = chuoi.map((c, i) => { let id = c.id; while (daCo.has(id)) id = `c${i + 1}x${daCo.size}`; daCo.add(id); return { ...c, id }; });
  } else {
    // ── Chuyển v1 ⇒ v2 ──
    const catDau = so(o.catDau, 0, 0, VO_HAN);
    const catCuoiTho = o.catCuoi === null || o.catCuoi === undefined ? null : so(o.catCuoi, VO_HAN, 0, VO_HAN);
    const catBo = Array.isArray(o.catBo)
      ? o.catBo.slice(0, 500).flatMap((d) => {
        if (typeof d !== 'object' || d === null) return [];
        const a = so((d as Record<string, unknown>).a, -1, 0, VO_HAN);
        const b = so((d as Record<string, unknown>).b, -1, 0, VO_HAN);
        return a >= 0 && b > a ? [{ a, b }] : [];
      })
      : [];
    const dai = thoiLuongChinh > 0 ? thoiLuongChinh : VO_HAN;
    const giu = doanGiu({ catDau, catCuoi: catCuoiTho !== null && catCuoiTho > catDau ? catCuoiTho : null, catBo }, dai);
    chuoi = giu.map((g, i) => ({ id: `c${i + 1}`, nguon: '', a: g.a, b: g.b, amLuong: 1, tat: false }));
    const coCat = catDau > 0 || catCuoiTho !== null || catBo.length > 0;
    if (coCat && giu.length) {
      lop = lop.flatMap((l) => {
        const a = nguonSangDung(l.batDau, giu);
        const b = nguonSangDung(l.ketThuc, giu);
        return b - a >= 0.1 ? [{ ...l, batDau: a, ketThuc: b }] : [];
      });
      danhDau = danhDau.map((d) => ({ ...d, t: nguonSangDung(d.t, giu) }));
      tBia = nguonSangDung(tBia, giu);
    }
  }
  const tDanh = new Set<number>();
  danhDau = danhDau.sort((a, b) => a.t - b.t).filter((d) => { const k = Math.round(d.t * 100); if (tDanh.has(k)) return false; tDanh.add(k); return true; });
  return donKhoi({
    phienBan: 2,
    chuoi,
    mocNguon: Array.isArray(o.mocNguon)
      ? [...new Set(o.mocNguon.slice(0, 2000).filter((x): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= VO_HAN))].sort((a, b) => a - b)
      : [],
    amThanh: {
      ranh: mot(am.ranh, ['vi', 'viGoc', 'tat'] as const, 'vi'), amLuong: so(am.amLuong, 1, 0, 2),
      khuNhieu: bool(am.khuNhieu, false), giamNhacKhiNoi: bool(am.giamNhacKhiNoi, true), chuanHoa: bool(am.chuanHoa, false),
      ...(am.lamRoGiong === true ? { lamRoGiong: true } : {}),
      ...(chuanHoaLamSach(am.lamSach) ? { lamSach: chuanHoaLamSach(am.lamSach) } : {}),
      ...(chuanHoaMixer(am.mixer) ? { mixer: chuanHoaMixer(am.mixer)! } : {}),
      ...(am.ducking && typeof am.ducking === 'object' ? { ducking: chuanHoaDucking(am.ducking) } : {}),
    },
    lop,
    amPhu: (() => {
      const ds = Array.isArray(o.amPhu) ? o.amPhu.slice(0, 200).map(chuanHoaAmPhu).filter((x): x is AmPhu => !!x) : [];
      const daCo = new Set<string>();
      return ds.map((x, i) => { let id = x.id; while (daCo.has(id)) id = `am${i + 1}x${daCo.size}`; daCo.add(id); return { ...x, id }; });
    })(),
    videoPhu: (() => {
      const ds = Array.isArray(o.videoPhu) ? o.videoPhu.slice(0, 100).map(chuanHoaVideoPhu).filter((x): x is VideoPhu => !!x) : [];
      const daCo = new Set<string>();
      return ds.map((x, i) => { let id = x.id; while (daCo.has(id)) id = `vp${i + 1}x${daCo.size}`; daCo.add(id); return { ...x, id }; });
    })(),
    danhDau,
    doanCon: Array.isArray(o.doanCon)
      ? o.doanCon.slice(0, 500).flatMap((d, i) => {
        if (typeof d !== 'object' || d === null) return [];
        const x = d as Record<string, unknown>;
        const a = so(x.a, -1, 0, VO_HAN);
        const b = so(x.b, -1, 0, VO_HAN);
        if (a < 0 || b - a < 0.1) return [];
        const id = typeof x.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(x.id) ? x.id : `d${i + 1}`;
        return [{ id, a, b, ten: chu(x.ten, '', 80), sao: Math.round(so(x.sao, 0, 0, 5)) }];
      })
      : [],
    phuDe: {
      bat: bool(pd.bat, md.phuDe.bat),
      nguon: mot(pd.nguon, ['vi', 'goc', 'ca-hai'] as const, 'vi'),
      font: font(pd.font),
      co: so(pd.co, md.phuDe.co, 12, 160),
      mau: mau(pd.mau, md.phuDe.mau),
      mauGoc: mau(pd.mauGoc, md.phuDe.mauGoc),
      kieu: mot(pd.kieu, ['nen', 'vien', 'bong'] as const, 'nen'),
      viTri: mot(pd.viTri, ['duoi', 'tren'] as const, 'duoi'),
      ...(pd.vungAnToan === true ? { vungAnToan: true } : {}),
    },
    anhBia: { bat: bool(bia.bat, false), t: tBia },
    xuat: {
      chatLuong: mot(xuat.chatLuong, ['720p', '1080p'] as const, '1080p'),
      kemPhuDeMem: bool(xuat.kemPhuDeMem, true),
      khung: mot(xuat.khung, ['goc', '16:9', '9:16', '1:1'] as const, 'goc'),
      cachVua: mot(xuat.cachVua, ['cat', 'nen-mo'] as const, 'cat'),
      reX: so(xuat.reX, 0.5, 0, 1),
      reY: so(xuat.reY, 0.5, 0, 1),
    },
    mau: chuanHoaMau(o.mau),
    hieuUngNhip: chuanHoaNhip(o.hieuUngNhip),
    ...(lookCoTacDung(chuanHoaLook(o.look)) ? { look: chuanHoaLook(o.look)! } : {}),
    ...(chuanHoaDsLopMau(o.mauLop) ? { mauLop: chuanHoaDsLopMau(o.mauLop)! } : {}),
    ...(() => { const tt = chuanHoaTiengThay(o.tiengThay); return tt.length ? { tiengThay: tt } : {}; })(),
    ...(() => { const mc = chuanHoaMulticam(o.multicam); return mc ? { multicam: mc } : {}; })(),
    ...(() => { const k = chuanHoaDsKhoi(o.khoi); return k.length ? { khoi: k } : {}; })(),
    ...(() => { const v = chuanHoaCauHinhVai(o.vai); return v ? { vai: v } : {}; })(),
    ...(o.lienKet === false ? { lienKet: false as const } : {}),
    capNhat: typeof o.capNhat === 'string' && !Number.isNaN(Date.parse(o.capNhat)) ? o.capNhat : md.capNhat,
  });
}

// ── Thời gian: phần giữ lại, ánh xạ nguồn ⇄ bản xuất ────────────────────────────

export type Doan = { a: number; b: number };

/** Sắp xếp + gộp các đoạn chồng/chạm nhau. */
export function gopDoan(ds: Doan[]): Doan[] {
  const s = ds.filter((d) => d.b > d.a).map((d) => ({ ...d })).sort((x, y) => x.a - y.a);
  const ra: Doan[] = [];
  for (const d of s) {
    const cuoi = ra[ra.length - 1];
    if (cuoi && d.a <= cuoi.b + 1e-6) cuoi.b = Math.max(cuoi.b, d.b);
    else ra.push(d);
  }
  return ra;
}

/** Các đoạn NGUỒN được giữ khi xuất: [catDau, catCuoi] trừ các đoạn cắt bỏ; bỏ mẩu < 0,05 s. */
export function doanGiu(d: { catDau: number; catCuoi: number | null; catBo: Doan[] }, thoiLuong: number): Doan[] {
  const dau = Math.max(0, Math.min(d.catDau, thoiLuong));
  const cuoi = Math.min(thoiLuong, d.catCuoi ?? thoiLuong);
  if (cuoi - dau < 0.05) return [];
  let ds: Doan[] = [{ a: dau, b: cuoi }];
  for (const c of gopDoan(d.catBo)) {
    ds = ds.flatMap((g) => {
      if (c.b <= g.a || c.a >= g.b) return [g];
      const ra: Doan[] = [];
      if (c.a > g.a) ra.push({ a: g.a, b: c.a });
      if (c.b < g.b) ra.push({ a: c.b, b: g.b });
      return ra;
    });
  }
  return ds.filter((g) => g.b - g.a >= 0.05);
}

export const tongDai = (ds: Doan[]): number => ds.reduce((s, d) => s + (d.b - d.a), 0);

export interface CauTg { batDau: number; ketThuc: number; chu: string }

function moc(t: number): string {
  const ms = Math.max(0, Math.round(t * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const p = (n: number, d = 2) => String(n).padStart(d, '0');
  return `${p(h)}:${p(m)}:${p(s)},${p(ms % 1000, 3)}`;
}

export function vietSrt(ds: CauTg[]): string {
  return ds.map((c, i) => `${i + 1}\n${moc(c.batDau)} --> ${moc(c.ketThuc)}\n${c.chu}\n`).join('\n');
}

// ── Khung phủ: chia thời gian thành các đoạn mà ảnh phủ không đổi ────────────────

export interface DoanPhu {
  a: number;
  b: number;
  /** Giây để vẽ đoạn này (lớp chuyển động cần biết thời điểm). */
  t: number;
  /** Khoá nội dung — hai đoạn cùng khoá dùng chung một ảnh PNG. '' = không có gì để vẽ. */
  khoa: string;
  lop: string[];
  cauVi: number;
  cauGoc: number;
}

function chiSoCau(ds: CauTg[], t: number): number {
  for (let i = 0; i < ds.length; i += 1) if (ds[i].batDau <= t && t < ds[i].ketThuc) return i;
  return -1;
}

/**
 * Chia [tu, den] (thời gian nguồn) thành các đoạn liên tiếp mà tập lớp đang hiện + câu phụ đề đốt cứng không đổi.
 * Renderer vẽ mỗi KHOÁ một lần thành PNG; ffmpeg ghép thành một luồng ảnh phủ (concat demuxer) chồng lên video.
 */
/**
 * Chia [tu, den] thành các đoạn có cùng nội dung phủ. Lớp đang CHUYỂN ĐỘNG (khoá hình, vào/ra, chữ động) thì chia
 * theo từng khung `fps` — mỗi khung một ảnh. `locLop` chọn lớp thuộc tầng đang dựng (thường / sau người).
 */
export function chiaKhungPhu(
  d: Pick<DuAn, 'lop' | 'phuDe'>, cauVi: CauTg[], cauGoc: CauTg[], tu: number, den: number,
  fps = 30, locLop: (l: Lop) => boolean = () => true, coPhuDe = true,
): DoanPhu[] {
  const lop = d.lop.filter((l) => !l.an && l.ketThuc > tu && l.batDau < den && locLop(l));
  const dungVi = coPhuDe && d.phuDe.bat && d.phuDe.nguon !== 'goc' ? cauVi.filter((c) => c.ketThuc > tu && c.batDau < den) : [];
  const dungGoc = coPhuDe && d.phuDe.bat && d.phuDe.nguon !== 'vi' ? cauGoc.filter((c) => c.ketThuc > tu && c.batDau < den) : [];
  const moc = new Set<number>([tu, den]);
  for (const l of lop) { moc.add(l.batDau); moc.add(l.ketThuc); }
  for (const c of [...dungVi, ...dungGoc]) { moc.add(c.batDau); moc.add(c.ketThuc); }
  const dongLop = new Map(lop.map((l) => [l.id, khoangDong(l)] as const));
  const dong = [...dongLop.values()].flat();
  const buoc = 1 / Math.max(1, fps);
  for (const [a, b] of dong) {
    for (let k = Math.ceil((a - 1e-6) / buoc); k * buoc < b; k += 1) moc.add(Math.round(k * buoc * 1e6) / 1e6);
    moc.add(a);
    moc.add(b);
  }
  const ds = [...moc].filter((t) => t >= tu && t <= den).sort((a, b) => a - b);
  const ra: DoanPhu[] = [];
  for (let i = 0; i < ds.length - 1; i += 1) {
    const a = ds[i];
    const b = ds[i + 1];
    if (b - a < 1e-4) continue;
    const giua = (a + b) / 2;
    const dangLop = lop.filter((l) => l.batDau <= giua && giua < l.ketThuc).map((l) => l.id);
    // Đoạn tĩnh giữa hai khoảng chuyển động (vd. sau từ 1, sau từ cuối) trông KHÁC nhau ⇒ khoá ghi pha của từng lớp,
    // không thì hai đoạn dùng chung một ảnh (renderer vẽ mỗi khoá một lần) và từ đã hiện biến mất trong bản xuất.
    const pha = dangLop.map((id) => { const n = (dongLop.get(id) ?? []).filter(([, q]) => q <= giua).length; return n ? `${id}~${n}` : id; });
    const cv = dungVi.length ? chiSoCau(cauVi, giua) : -1;
    const cg = dungGoc.length ? chiSoCau(cauGoc, giua) : -1;
    const dongNay = dong.some(([p, q]) => giua >= p && giua < q);
    const khoa = dangLop.length || cv >= 0 || cg >= 0 ? `${pha.join(',')}|${cv}|${cg}${dongNay ? `@${a.toFixed(4)}` : ''}` : '';
    const p = ra[ra.length - 1];
    if (p && p.khoa === khoa) p.b = b;
    else ra.push({ a, b, t: dongNay ? a : giua, khoa, lop: dangLop, cauVi: cv, cauGoc: cg });
  }
  return ra;
}

export const TI_LE_KHUNG: Record<Exclude<KhungXuat, 'goc'>, number> = { '16:9': 16 / 9, '9:16': 9 / 16, '1:1': 1 };

/** Tỉ lệ rộng/cao của khung ra. */
export function tiLeKhung(khung: KhungXuat, rongNguon: number, caoNguon: number): number {
  if (khung !== 'goc') return TI_LE_KHUNG[khung];
  return rongNguon > 0 && caoNguon > 0 ? rongNguon / caoNguon : 16 / 9;
}

/**
 * Kích thước bản xuất (cả hai chẵn — yuv420p). "Chất lượng" là CẠNH NGẮN: 1080p dọc = 1080×1920, vuông = 1080×1080.
 * Khung gốc không phóng to nguồn nhỏ hơn.
 */
export function kichThuocXuat(chatLuong: ChatLuong, khung: KhungXuat, rongNguon: number, caoNguon: number): { rong: number; cao: number } {
  const chan = (n: number) => Math.max(2, Math.round(n / 2) * 2);
  let canhNgan = chatLuong === '720p' ? 720 : 1080;
  const tl = tiLeKhung(khung, rongNguon, caoNguon);
  if (khung === 'goc' && rongNguon > 0 && caoNguon > 0) canhNgan = Math.min(canhNgan, Math.min(rongNguon, caoNguon));
  return tl >= 1 ? { rong: chan(canhNgan * tl), cao: chan(canhNgan) } : { rong: chan(canhNgan), cao: chan(canhNgan / tl) };
}

/**
 * Vùng nguồn giữ lại khi CẮT cho vừa khung (px nguồn, số chẵn). `reX`/`reY` 0..1 = trượt vùng cắt từ trái→phải /
 * trên→dưới (0,5 = giữa). Cùng tỉ lệ ⇒ cả khung.
 */
export function vungCat(rongNguon: number, caoNguon: number, tiLe: number, reX: number, reY: number): { x: number; y: number; rong: number; cao: number } {
  const chan = (n: number) => Math.max(2, Math.floor(n / 2) * 2);
  const tlNguon = rongNguon / caoNguon;
  if (Math.abs(tlNguon - tiLe) < 0.01) return { x: 0, y: 0, rong: chan(rongNguon), cao: chan(caoNguon) };
  if (tlNguon > tiLe) {
    const rong = chan(caoNguon * tiLe);
    return { x: Math.floor(((rongNguon - rong) * reX) / 2) * 2, y: 0, rong, cao: chan(caoNguon) };
  }
  const cao = chan(rongNguon / tiLe);
  return { x: 0, y: Math.floor(((caoNguon - cao) * reY) / 2) * 2, rong: chan(rongNguon), cao };
}
