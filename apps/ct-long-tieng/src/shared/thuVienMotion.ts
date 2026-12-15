/**
 * THƯ VIỆN MẪU MOTION CHO CREATOR (K4) — 24 mẫu theo 7 nhóm (tiêu đề mở bài, lower third, kêu gọi đăng ký/theo dõi,
 * hashtag, callout chỉ vào màn hình, đếm ngược/tiến độ, outro). Xây TIẾP trên `motion.ts`: cùng lệnh `themMotion`
 * (mã mẫu của thư viện đi chung trường `mau`), cùng kiểu "nhóm lớp thô" đưa qua `chuanHoaLop`, cùng hệ toạ độ
 * `fx`/`fy` (px ở khung cạnh ngắn 1080 ⇒ 0..1), nên sau khi chèn từng lớp sửa tiếp như lớp thường.
 *
 *  - Màu + font lấy từ BRAND KIT (`brand` trong tham số; thiếu ⇒ brand mặc định của kênh).
 *  - Mỗi mẫu tự đo cỡ chữ theo VÙNG AN TOÀN của tỉ lệ khung (`vungAnToan`): 16:9 chừa 5 % mỗi mép; 9:16 chừa thanh
 *    trên (10 %), dải chú thích + nút dưới (20 %) và cột nút bên phải (12 %) của TikTok/Reels/Shorts.
 *  - Callout dùng lớp hình J4 (elip/khung/đường có mũi tên, vẽ dần bằng khoá `veDen`, nét đứt, mặt nạ đảo cho
 *    tiêu điểm); `diem` = điểm cần chỉ (toạ độ khung 0..1).
 *  - Tiêu đề 3D dùng `baChieu` (three.js) + preset chất liệu có ĐÈN HDRI của kho (`PRESET_CHU_3D`).
 *
 * THUẦN: không DOM. Nút "Đăng ký / Theo dõi / chuông" chỉ là HÌNH + CHỮ tự dựng, không dùng logo của nền tảng nào.
 */
import { rongGiuaAnToan, vungAnToanTiLe, type Vung } from './vungNenTang';
import type { BaChieu, ChatLieu3d } from './baChieu';

export type NhomMauMotion = 'tieu-de' | 'lower-third' | 'keu-goi' | 'hashtag' | 'callout' | 'dem-nguoc' | 'outro';
export const NHOM_MAU_MOTION: Array<{ ma: NhomMauMotion; ten: string }> = [
  { ma: 'tieu-de', ten: 'Tiêu đề mở bài' },
  { ma: 'lower-third', ten: 'Lower third' },
  { ma: 'keu-goi', ten: 'Đăng ký / theo dõi' },
  { ma: 'hashtag', ten: 'Hashtag / chủ đề' },
  { ma: 'callout', ten: 'Callout chỉ màn hình' },
  { ma: 'dem-nguoc', ten: 'Đếm ngược / tiến độ' },
  { ma: 'outro', ten: 'Outro' },
];

/** Bảng màu + font của brand mà mẫu cần (cùng tên trường với `BrandKit`). */
export interface BrandMotion {
  ten?: string;
  font?: { tieuDe?: string; noiDung?: string };
  mau?: { chinh?: string; phu?: string; nhan?: string; chu?: string; nen?: string };
}
/** = `BRAND_MAC_DINH` (brand.ts) — chép lại để tránh vòng import brand → lenh → motion (test giữ hai bên khớp). */
export const BRAND_MOTION_MAC_DINH = {
  ten: 'cuongthai.com',
  font: { tieuDe: 'Be Vietnam Pro', noiDung: 'Be Vietnam Pro' },
  mau: { chinh: '#4b8ef0', phu: '#4cc48a', nhan: '#dfa647', chu: '#ffffff', nen: '#111113' },
};

/** Preset chữ 3D tiêu đề: chất liệu + đèn HDRI của kho (Poly Haven, CC0). */
export const PRESET_CHU_3D: Record<'kim-loai' | 'neon' | 'dat-set' | 'vang-kim', { ten: string; chatLieu: ChatLieu3d; mau?: string; hdri: string; hdriSang: number; hdriXoay: number; dong: BaChieu['dong']; day: number }> = {
  'kim-loai': { ten: 'Kim loại studio', chatLieu: 'kim-loai', mau: '#d7dee8', hdri: '3d/hdri/studio_small_08_2k.hdr', hdriSang: 1.2, hdriXoay: 40, dong: 'bay-vao', day: 0.55 },
  'vang-kim': { ten: 'Vàng kim', chatLieu: 'kim-loai', mau: '#f3c26b', hdri: '3d/hdri/brown_photostudio_02_2k.hdr', hdriSang: 1.3, hdriXoay: -30, dong: 'lac', day: 0.5 },
  neon: { ten: 'Neon đêm', chatLieu: 'neon', hdri: '3d/hdri/rooftop_night_2k.hdr', hdriSang: 0.8, hdriXoay: 0, dong: 'troi', day: 0.35 },
  'dat-set': { ten: 'Đất sét', chatLieu: 'dat-set', hdri: '3d/hdri/artist_workshop_2k.hdr', hdriSang: 1.1, hdriXoay: 70, dong: 'lat', day: 0.7 },
};

export interface ThamSoThuVien {
  batDau: number;
  ketThuc?: number;
  chu?: string[];
  /** Màu nhấn / nền ghi đè lên brand (tương thích tham số `mau1`/`mau2` của mẫu cũ). */
  mau1?: string;
  mau2?: string;
  brand?: BrandMotion;
  /** Callout: điểm cần chỉ (toạ độ khung 0..1). */
  diem?: [number, number];
  /** Đếm ngược: số bắt đầu; tiến độ: phần trăm đạt tới (0..100). */
  tu?: number;
  den?: number;
}

type LopTho = Record<string, unknown>;
const laMau = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const laFont = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9 ]{0,39}$/.test(v.trim());
const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const kep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Vùng an toàn (toạ độ khung 0..1) theo tỉ lệ rộng/cao — bảng chung `vungNenTang.ts` (cùng số với Soát). */
export const vungAnToan = (R: number): Vung => vungAnToanTiLe(R);

/**
 * Bề rộng ƯỚC của dòng chữ theo px ở khung 1080 — dùng để chọn cỡ chữ vừa vùng an toàn. Đo thật (canvas trong app,
 * 15/12): Montserrat 800 IN HOA 0,78–0,80 em/ký tự ("CÔNG CỤ ĐÓNG" 848 px ở cỡ 100), Be Vietnam Pro 800 0,76; thường
 * 0,55–0,60. Hệ số IN HOA cũ 0,66 hụt ~15 % ⇒ caption Hormozi khung dọc lấn cột nút TikTok (K4b).
 */
export const rongChuUoc = (s: string, co: number): number => {
  let w = 0;
  for (const ch of s) w += /[A-ZĐÀ-Ỹ0-9]/.test(ch) && ch === ch.toUpperCase() && ch !== ch.toLowerCase() ? 0.8 : /\s/.test(ch) ? 0.3 : /[\u{1F300}-\u{1FAFF}☀-➿]/u.test(ch) ? 1.25 : 0.6;
  return w * co;
};

interface Ctx {
  r: number; doc: boolean; a: number;
  fx: (px: number) => number; fy: (px: number) => number;
  /** Vùng an toàn + bề rộng/cao của nó theo px ở khung 1080. */
  v: ReturnType<typeof vungAnToan>; rongPx: number; caoPx: number;
  ket: (md: number) => number;
  chu: (i: number) => string;
  m: { chinh: string; phu: string; nhan: string; chu: string; nen: string };
  f: { tieuDe: string; noiDung: string };
  tenKenh: string;
  /** Cỡ chữ lớn nhất ≤ coMax mà dòng `s` vừa `tiLe` bề rộng vùng an toàn. */
  coVua: (s: string, coMax: number, tiLe?: number) => number;
  /** Khung DỌC: tiêu đề dài ngắt thành 2 dòng cân nhau (chữ to hơn hẳn so với một dòng dài). */
  ngat: (s: string) => string;
  diem: [number, number];
  ts: ThamSoThuVien;
}

const ra = { ra: 'mo', daiRa: 0.4 };
const vaoRa = (vao: string, daiVao = 0.45) => ({ vao, daiVao, ...ra });
/** Khoá vẽ dần (trim path) từ 0 tới 1 trong `dai` giây, bắt đầu sau `tre` giây (tính từ đầu lớp). */
const veDan = (dai = 0.7, tre = 0) => [{ t: tre, veDen: 0, em: 'vao-ra' }, { t: tre + dai, veDen: 1, em: 'vao-ra' }];

function chuTD(c: Ctx, o: LopTho): LopTho {
  return { loai: 'chu', font: c.f.tieuDe, dam: true, bong: true, mau: c.m.chu, ...o };
}
function chuND(c: Ctx, o: LopTho): LopTho {
  return { loai: 'chu', font: c.f.noiDung, dam: false, bong: true, mau: c.m.chu, ...o };
}
function hinh(o: LopTho): LopTho {
  return { loai: 'hinh', day: 0, bo: 0, doMoNen: 1, ...o };
}
/** Mốc từng từ đều nhau (giây từ đầu lớp). */
const mocDeu = (s: string, buoc: number) => s.split(/\s+/).filter(Boolean).map((_, i) => Math.round(i * buoc * 1000) / 1000);
const tieuDeIn = (s: string) => s.toLocaleUpperCase('vi');

export interface MauThuVien {
  ma: string;
  nhom: NhomMauMotion;
  ten: string;
  moTa: string;
  chu: string[];
  /** Mặc định cần điểm chỉ (callout). */
  canDiem?: boolean;
  /** Thời lượng mặc định (giây). */
  dai: number;
  tao: (c: Ctx) => LopTho[];
}

function tieuDe3d(ma: keyof typeof PRESET_CHU_3D): MauThuVien['tao'] {
  return (c) => {
    const p = PRESET_CHU_3D[ma];
    const b = c.ket(4);
    const t = c.chu(0);
    const phu = c.chu(1);
    // Chữ 3D có phối cảnh + độ dày ⇒ chừa thêm (0,75 bề rộng vùng an toàn).
    const co = c.coVua(t, c.doc ? 150 : 170, 0.75);
    const mau = p.chatLieu === 'neon' ? c.m.chinh : p.chatLieu === 'dat-set' ? c.m.nhan : p.mau ?? c.m.chinh;
    return [
      chuTD(c, { ten: `Tiêu đề 3D · ${t.slice(0, 24)}`, noiDung: t, x: 0.5, y: c.doc ? 0.4 : 0.44, co, mau, bong: false, batDau: c.a, ketThuc: b, baChieu: { day: p.day, chatLieu: p.chatLieu, dong: p.dong, tocDo: 1, nghiengX: 0, nghiengY: 0, hdri: p.hdri, hdriSang: p.hdriSang, hdriXoay: p.hdriXoay }, hoatHinh: vaoRa('khong') }),
      ...(phu ? [chuND(c, { ten: `Tiêu đề 3D · ${phu.slice(0, 24)}`, noiDung: phu, x: 0.5, y: (c.doc ? 0.4 : 0.44) + c.fy(co * 0.75 + 60), co: c.coVua(phu, 46), batDau: c.a + 0.7, ketThuc: b, hoatHinh: vaoRa('truot-len', 0.5) })] : []),
    ];
  };
}

export const THU_VIEN_MOTION: MauThuVien[] = [
  // ── Tiêu đề mở bài ────────────────────────────────────────────────────────
  {
    ma: 'td-dap-tu', nhom: 'tieu-de', ten: 'Đập từng từ', moTa: 'Tiêu đề IN HOA đập vào từng từ, từ cuối tô màu nhấn + dòng phụ', chu: ['Docker trong 60 giây', 'Hiểu container từ số 0'], dai: 4,
    tao: (c) => {
      const b = c.ket(4);
      const t = c.ngat(tieuDeIn(c.chu(0)));
      const phu = c.chu(1);
      const co = c.coVua(t, c.doc ? 140 : 150, 0.82);
      const soTu = t.split(/\s+/).filter(Boolean).length;
      const y = c.doc ? 0.42 : 0.45;
      return [
        chuTD(c, { ten: `Tiêu đề · ${t.slice(0, 24)}`, noiDung: t, x: 0.5, y, co, vien: { bat: true, mau: '#000000', day: 5 }, batDau: c.a, ketThuc: b, chuDong: { kieu: 'zoom-tu', tu: mocDeu(t, 0.22), daiTu: 0.28, mauTu: [], nhoe: false, nhan: [soTu - 1], mauNhan: c.m.nhan, phongNhan: 1 }, hoatHinh: vaoRa('khong') }),
        ...(phu ? [chuND(c, { ten: `Tiêu đề · ${phu.slice(0, 24)}`, noiDung: phu, x: 0.5, y: y + c.fy(co * 0.61 * soDong(t) + 50), co: c.coVua(phu, 46), batDau: c.a + 0.25 * soTu + 0.2, ketThuc: b, hoatHinh: vaoRa('truot-len', 0.5) })] : []),
      ];
    },
  },
  {
    ma: 'td-gach-chan', nhom: 'tieu-de', ten: 'Gạch chân vẽ dần', moTa: 'Tiêu đề trượt lên, nét gạch chân màu nhấn tự vẽ ra dưới chữ', chu: ['Tối ưu Dockerfile', 'Ảnh nhẹ hơn 10 lần'], dai: 4,
    tao: (c) => {
      const b = c.ket(4);
      const t = c.ngat(c.chu(0));
      const phu = c.chu(1);
      const co = c.coVua(t, c.doc ? 120 : 130, 0.85);
      const y = c.doc ? 0.42 : 0.44;
      const rong = Math.min(Math.max(...t.split('\n').map((d) => rongChuUoc(d, co))), c.rongPx * 0.85);
      const yg = y + c.fy(co * 0.61 * soDong(t));
      return [
        chuTD(c, { ten: `Tiêu đề · ${t.slice(0, 24)}`, noiDung: t, x: 0.5, y, co, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('truot-len', 0.55) }),
        hinh({ kieu: 'duong', ten: 'Tiêu đề · gạch chân', x: 0.5, y: yg, rong: c.fx(rong), cao: c.fy(30), diem: [[-0.5, 0.3], [-0.15, -0.1], [0.2, 0.15], [0.5, -0.3]], mau: c.m.nhan, mauVien: c.m.nhan, doMoNen: 0, day: 12, batDau: c.a + 0.35, ketThuc: b, khoa: veDan(0.6), hoatHinh: { vao: 'khong', daiVao: 0.3, ...ra } }),
        ...(phu ? [chuND(c, { ten: `Tiêu đề · ${phu.slice(0, 24)}`, noiDung: phu, x: 0.5, y: yg + c.fy(70), co: c.coVua(phu, 44), mau: c.m.chu, batDau: c.a + 0.9, ketThuc: b, hoatHinh: vaoRa('mo', 0.5) })] : []),
      ];
    },
  },
  {
    ma: 'td-khung-ve', nhom: 'tieu-de', ten: 'Khung vẽ dần', moTa: 'Nhãn số tập + tiêu đề trong khung chữ nhật tự vẽ quanh chữ', chu: ['TẬP 01', 'Linux cho người mới'], dai: 4.5,
    tao: (c) => {
      const b = c.ket(4.5);
      const nhan = c.chu(0);
      const t = c.ngat(c.chu(1) || c.chu(0));
      const co = c.coVua(t, c.doc ? 104 : 116, 0.78);
      const y = c.doc ? 0.44 : 0.47;
      const rong = Math.min(Math.max(...t.split('\n').map((d) => rongChuUoc(d, co))) + 120, c.rongPx * 0.95);
      const cao = co * 1.22 * soDong(t) + 80;
      return [
        hinh({ kieu: 'khung', ten: 'Tiêu đề · khung', x: 0.5, y, rong: c.fx(rong), cao: c.fy(cao), mau: c.m.chinh, mauVien: c.m.chinh, doMoNen: 0, day: 6, bo: 6, batDau: c.a, ketThuc: b, khoa: veDan(0.9), hoatHinh: { vao: 'khong', daiVao: 0.3, ...ra } }),
        ...(nhan && c.chu(1) ? [chuTD(c, { ten: `Tiêu đề · ${nhan.slice(0, 20)}`, noiDung: nhan, x: 0.5, y: y - c.fy(cao / 2), co: 36, mau: c.m.chu, bong: false, nen: { bat: true, mau: c.m.chinh, doMo: 1, bo: 8 }, batDau: c.a + 0.6, ketThuc: b, hoatHinh: vaoRa('phong', 0.35) })] : []),
        chuTD(c, { ten: `Tiêu đề · ${t.slice(0, 24)}`, noiDung: t, x: 0.5, y, co, batDau: c.a + 0.45, ketThuc: b, hoatHinh: vaoRa('nhoe', 0.6) }),
      ];
    },
  },
  { ma: 'td-3d-kim-loai', nhom: 'tieu-de', ten: '3D kim loại', moTa: 'Tiêu đề khối 3D kim loại bay vào, đèn studio HDRI', chu: ['KUBERNETES', 'Từ số 0 tới triển khai'], dai: 4, tao: tieuDe3d('kim-loai') },
  { ma: 'td-3d-neon', nhom: 'tieu-de', ten: '3D neon', moTa: 'Tiêu đề 3D phát sáng neon màu brand, đèn đêm HDRI', chu: ['DEVOPS', 'Một ngày làm việc'], dai: 4, tao: tieuDe3d('neon') },
  { ma: 'td-3d-dat-set', nhom: 'tieu-de', ten: '3D đất sét', moTa: 'Tiêu đề 3D chất đất sét mềm lật lên, đèn xưởng HDRI', chu: ['GIT', 'Ba lệnh cứu bạn'], dai: 4, tao: tieuDe3d('dat-set') },

  // ── Lower third ───────────────────────────────────────────────────────────
  {
    ma: 'lt-kinh-mo', nhom: 'lower-third', ten: 'Thẻ kính mờ', moTa: 'Thẻ bo tròn nền mờ + chấm màu nhấn, tên và chức danh', chu: ['Cường Hoàng', 'Lập trình viên · cuongthai.com'], dai: 5,
    tao: (c) => {
      const b = c.ket(5);
      const ten = c.chu(0);
      const phu = c.chu(1);
      const k = c.doc ? 1.3 : 1;
      const coTen = Math.min(Math.round(54 * k), c.coVua(ten, 80, 0.62));
      const coPhu = Math.min(Math.round(30 * k), c.coVua(phu, 50, 0.7));
      const pad = 34 * k;
      const rong = Math.min(Math.max(rongChuUoc(ten, coTen), rongChuUoc(phu, coPhu)) + pad * 2 + 40 * k, c.rongPx * 0.98);
      const cao = (phu ? 130 : 96) * k;
      const x0 = c.v.x0 + c.fx(10);
      const y = c.v.y1 - c.fy(cao / 2 + (c.doc ? 20 : 30));
      const xc = x0 + c.fx(pad + 40 * k);
      return [
        hinh({ kieu: 'chu-nhat', ten: 'Lower third · thẻ', x: x0 + c.fx(rong / 2), y, rong: c.fx(rong), cao: c.fy(cao), mau: c.m.nen, doMoNen: 0.62, bo: 22 * k, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('truot-phai', 0.45) }),
        hinh({ kieu: 'tron', ten: 'Lower third · chấm', x: x0 + c.fx(pad + 8 * k), y: phu ? y - c.fy(22 * k) : y, rong: c.fx(16 * k), cao: c.fy(16 * k), mau: c.m.nhan, batDau: c.a + 0.3, ketThuc: b, hoatHinh: vaoRa('nay', 0.4) }),
        chuTD(c, { ten: `Lower third · ${ten.slice(0, 24)}`, noiDung: ten, neo: 'trai', x: xc, y: phu ? y - c.fy(22 * k) : y, co: coTen, bong: false, batDau: c.a + 0.15, ketThuc: b, hoatHinh: vaoRa('truot-phai', 0.45) }),
        ...(phu ? [chuND(c, { ten: `Lower third · ${phu.slice(0, 24)}`, noiDung: phu, neo: 'trai', x: xc, y: y + c.fy(30 * k), co: coPhu, bong: false, mau: c.m.phu, batDau: c.a + 0.3, ketThuc: b, hoatHinh: vaoRa('mo', 0.5) })] : []),
      ];
    },
  },
  {
    ma: 'lt-vach-doc', nhom: 'lower-third', ten: 'Vạch dọc tối giản', moTa: 'Vạch dọc màu nhấn tự vẽ, tên trượt ra, chức danh hiện dần — không tấm lót', chu: ['Cường Hoàng', 'DevOps · cuongthai.com'], dai: 5,
    tao: (c) => {
      const b = c.ket(5);
      const ten = c.chu(0);
      const phu = c.chu(1);
      const k = c.doc ? 1.3 : 1;
      const coTen = Math.min(Math.round(60 * k), c.coVua(ten, 90, 0.8));
      const coPhu = Math.min(Math.round(32 * k), c.coVua(phu, 50, 0.85));
      const cao = (phu ? 120 : 80) * k;
      const x0 = c.v.x0 + c.fx(16);
      const y = c.v.y1 - c.fy(cao / 2 + (c.doc ? 20 : 30));
      return [
        hinh({ kieu: 'duong', ten: 'Lower third · vạch', x: x0, y, rong: c.fx(8), cao: c.fy(cao), diem: [[0, 0.5], [0, -0.5]], mau: c.m.nhan, mauVien: c.m.nhan, doMoNen: 0, day: 8 * k, batDau: c.a, ketThuc: b, khoa: veDan(0.45), hoatHinh: { vao: 'khong', daiVao: 0.3, ...ra } }),
        chuTD(c, { ten: `Lower third · ${ten.slice(0, 24)}`, noiDung: ten, neo: 'trai', x: x0 + c.fx(28 * k), y: phu ? y - c.fy(24 * k) : y, co: coTen, batDau: c.a + 0.3, ketThuc: b, hoatHinh: vaoRa('truot-phai', 0.45) }),
        ...(phu ? [chuND(c, { ten: `Lower third · ${phu.slice(0, 24)}`, noiDung: phu, neo: 'trai', x: x0 + c.fx(28 * k), y: y + c.fy(34 * k), co: coPhu, batDau: c.a + 0.55, ketThuc: b, hoatHinh: vaoRa('mo', 0.5) })] : []),
      ];
    },
  },
  {
    ma: 'lt-hai-tang', nhom: 'lower-third', ten: 'Hai tầng màu', moTa: 'Tên trên khối màu chính, chức danh trên khối nền — hai khối trượt so le', chu: ['Cường Hoàng', 'Sinh viên FPT · DevOps'], dai: 5,
    tao: (c) => {
      const b = c.ket(5);
      const ten = tieuDeIn(c.chu(0));
      const phu = c.chu(1);
      const k = c.doc ? 1.3 : 1;
      const coTen = Math.min(Math.round(50 * k), c.coVua(ten, 80, 0.8));
      const coPhu = Math.min(Math.round(30 * k), c.coVua(phu, 50, 0.85));
      const r1 = Math.min(rongChuUoc(ten, coTen) + 60 * k, c.rongPx * 0.95);
      const r2 = Math.min(rongChuUoc(phu, coPhu) + 50 * k, c.rongPx * 0.95);
      const h1 = coTen * 1.5;
      const h2 = coPhu * 1.6;
      const x0 = c.v.x0 + c.fx(10);
      const y2 = c.v.y1 - c.fy(h2 / 2 + (c.doc ? 20 : 30));
      const y1 = y2 - c.fy(h2 / 2 + h1 / 2);
      return [
        hinh({ kieu: 'chu-nhat', ten: 'Lower third · khối tên', x: x0 + c.fx(r1 / 2), y: y1, rong: c.fx(r1), cao: c.fy(h1), mau: c.m.chinh, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('truot-phai', 0.4) }),
        ...(phu ? [hinh({ kieu: 'chu-nhat', ten: 'Lower third · khối phụ', x: x0 + c.fx(r2 / 2), y: y2, rong: c.fx(r2), cao: c.fy(h2), mau: c.m.nen, doMoNen: 0.9, batDau: c.a + 0.15, ketThuc: b, hoatHinh: vaoRa('truot-phai', 0.4) })] : []),
        chuTD(c, { ten: `Lower third · ${ten.slice(0, 24)}`, noiDung: ten, neo: 'trai', x: x0 + c.fx(30 * k), y: y1, co: coTen, bong: false, mau: '#ffffff', batDau: c.a + 0.2, ketThuc: b, hoatHinh: vaoRa('mo', 0.35) }),
        ...(phu ? [chuND(c, { ten: `Lower third · ${phu.slice(0, 24)}`, noiDung: phu, neo: 'trai', x: x0 + c.fx(25 * k), y: y2, co: coPhu, bong: false, batDau: c.a + 0.35, ketThuc: b, hoatHinh: vaoRa('mo', 0.35) })] : []),
      ];
    },
  },
  {
    ma: 'lt-avatar', nhom: 'lower-third', ten: 'Avatar chữ cái', moTa: 'Vòng tròn chữ cái đầu nảy ra, tên + chức danh bên cạnh', chu: ['Cường Hoàng', 'Lập trình viên'], dai: 5,
    tao: (c) => {
      const b = c.ket(5);
      const ten = c.chu(0);
      const phu = c.chu(1);
      const k = c.doc ? 1.3 : 1;
      const d = 104 * k;
      const coTen = Math.min(Math.round(52 * k), c.coVua(ten, 80, 0.62));
      const coPhu = Math.min(Math.round(30 * k), c.coVua(phu, 50, 0.65));
      const x0 = c.v.x0 + c.fx(10 + d / 2);
      const y = c.v.y1 - c.fy(d / 2 + (c.doc ? 20 : 30));
      const chuCai = (ten.trim()[0] ?? 'C').toLocaleUpperCase('vi');
      return [
        hinh({ kieu: 'tron', ten: 'Lower third · avatar', x: x0, y, rong: c.fx(d), cao: c.fy(d), mau: c.m.chinh, mauVien: c.m.chu, day: 4, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('nay', 0.5) }),
        chuTD(c, { ten: `Lower third · chữ cái ${chuCai}`, noiDung: chuCai, x: x0, y, co: Math.round(d * 0.5), bong: false, mau: '#ffffff', batDau: c.a + 0.15, ketThuc: b, hoatHinh: vaoRa('phong', 0.35) }),
        chuTD(c, { ten: `Lower third · ${ten.slice(0, 24)}`, noiDung: ten, neo: 'trai', x: x0 + c.fx(d / 2 + 26 * k), y: phu ? y - c.fy(20 * k) : y, co: coTen, batDau: c.a + 0.3, ketThuc: b, hoatHinh: vaoRa('truot-phai', 0.4) }),
        ...(phu ? [chuND(c, { ten: `Lower third · ${phu.slice(0, 24)}`, noiDung: phu, neo: 'trai', x: x0 + c.fx(d / 2 + 26 * k), y: y + c.fy(30 * k), co: coPhu, mau: c.m.phu, batDau: c.a + 0.45, ketThuc: b, hoatHinh: vaoRa('mo', 0.4) })] : []),
      ];
    },
  },

  // ── Kêu gọi đăng ký / theo dõi ────────────────────────────────────────────
  {
    ma: 'kg-dang-ky', nhom: 'keu-goi', ten: 'Nút Đăng ký + bấm', moTa: 'Nút bo tròn nảy ra, mũi tên bấm vào, nút đổi sang "Đã đăng ký"', chu: ['ĐĂNG KÝ', 'ĐÃ ĐĂNG KÝ'], dai: 4,
    tao: (c) => {
      const b = c.ket(4);
      const t0 = c.chu(0);
      const t1 = c.chu(1) || t0;
      const co = Math.min(c.doc ? 60 : 52, c.coVua(t1, 70, 0.55));
      const y = c.v.y1 - c.fy(c.doc ? 190 : 170);
      const bam = 1.4;
      const nut = { x: 0.5, y, co, bong: false, nen: { bat: true, mau: c.m.chinh, doMo: 1, bo: 80 }, mau: '#ffffff' };
      // Mũi tên (con trỏ) lao từ dưới phải vào nút đúng lúc bấm.
      const dx = c.fx(rongChuUoc(t0, co) * 0.3);
      return [
        chuTD(c, { ...nut, ten: `Kêu gọi · ${t0}`, noiDung: t0, batDau: c.a, ketThuc: c.a + bam + 0.05, khoa: [{ t: 0, tiLe: 1, em: 'vao-ra' }, { t: bam - 0.12, tiLe: 1, em: 'vao-ra' }, { t: bam, tiLe: 0.9, em: 'vao-ra' }], hoatHinh: { vao: 'nay', daiVao: 0.5, ra: 'khong', daiRa: 0.1 } }),
        chuTD(c, { ...nut, nen: { bat: true, mau: '#5b6270', doMo: 1, bo: 80 }, ten: `Kêu gọi · ${t1}`, noiDung: t1, batDau: c.a + bam, ketThuc: b, khoa: [{ t: 0, tiLe: 0.9, em: 'nay' }, { t: 0.35, tiLe: 1, em: 'nay' }], hoatHinh: { vao: 'khong', daiVao: 0.1, ...ra } }),
        hinh({ kieu: 'duong', ten: 'Kêu gọi · con trỏ', x: 0.5 + dx + c.fx(60), y: y + c.fy(70), rong: c.fx(120), cao: c.fy(120), diem: [[0.5, 0.5], [-0.5, -0.5]], muiDau: true, mau: '#ffffff', mauVien: '#ffffff', doMoNen: 0, day: 9, batDau: c.a + 0.6, ketThuc: c.a + bam + 0.6, khoa: veDan(0.55), hoatHinh: { vao: 'khong', daiVao: 0.1, ra: 'mo', daiRa: 0.3 } }),
      ];
    },
  },
  {
    ma: 'kg-theo-doi', nhom: 'keu-goi', ten: 'Theo dõi + tim', moTa: 'Nút "+ Theo dõi" bật ra, trái tim nảy cạnh nút', chu: ['+ Theo dõi', 'để xem phần 2'], dai: 4,
    tao: (c) => {
      const b = c.ket(4);
      const t = c.chu(0);
      const phu = c.chu(1);
      const co = Math.min(c.doc ? 58 : 50, c.coVua(t, 70, 0.5));
      const y = c.doc ? c.v.y1 - c.fy(170) : c.v.y1 - c.fy(130);
      const w = rongChuUoc(t, co) + co * 0.8;
      return [
        chuTD(c, { ten: `Kêu gọi · ${t}`, noiDung: t, x: 0.5, y, co, bong: false, mau: mauChuTrenNen(c.m.nhan), nen: { bat: true, mau: c.m.nhan, doMo: 1, bo: 18 }, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('nay', 0.5) }),
        { loai: 'nhan', ten: 'Kêu gọi · tim', kyTu: '❤️', x: 0.5 + c.fx(w / 2 + 70), y, co: Math.round(co * 1.5), batDau: c.a + 0.5, ketThuc: b, hoatHinh: vaoRa('nay', 0.5), khoa: [{ t: 0.6, tiLe: 1, em: 'vao-ra' }, { t: 0.8, tiLe: 1.25, em: 'vao-ra' }, { t: 1, tiLe: 1, em: 'vao-ra' }] },
        ...(phu ? [chuND(c, { ten: `Kêu gọi · ${phu.slice(0, 24)}`, noiDung: phu, x: 0.5, y: y + c.fy(co + 40), co: c.coVua(phu, 38), batDau: c.a + 0.8, ketThuc: b, hoatHinh: vaoRa('truot-len', 0.4) })] : []),
      ];
    },
  },
  {
    ma: 'kg-chuong', nhom: 'keu-goi', ten: 'Chuông thông báo', moTa: 'Chuông lắc (biểu thức) + lời nhắc bật thông báo', chu: ['Bật chuông để không lỡ video mới'], dai: 4,
    tao: (c) => {
      const b = c.ket(4);
      const t = c.chu(0);
      const co = c.coVua(t, c.doc ? 50 : 44, 0.72);
      const coChuong = Math.round(co * 2.2);
      const rong = rongChuUoc(t, co) + coChuong * 1.1;
      const x0 = 0.5 - c.fx(rong / 2);
      const y = c.doc ? c.v.y1 - c.fy(150) : c.v.y1 - c.fy(110);
      return [
        hinh({ kieu: 'chu-nhat', ten: 'Kêu gọi · nền', x: 0.5, y, rong: c.fx(rong + 60), cao: c.fy(coChuong * 1.25), mau: c.m.nen, doMoNen: 0.75, bo: 999, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('phong', 0.4) }),
        { loai: 'nhan', ten: 'Kêu gọi · chuông', kyTu: '🔔', x: x0 + c.fx(coChuong * 0.5), y, co: coChuong, batDau: c.a + 0.2, ketThuc: b, hoatHinh: vaoRa('nay', 0.45), bieuThuc: { xoay: 'value + sin(t*28)*18*clamp(1.6-t, 0, 1)' } },
        chuND(c, { ten: `Kêu gọi · ${t.slice(0, 24)}`, noiDung: t, neo: 'trai', x: x0 + c.fx(coChuong * 1.05), y, co, dam: true, bong: false, batDau: c.a + 0.35, ketThuc: b, hoatHinh: vaoRa('truot-phai', 0.4) }),
      ];
    },
  },

  // ── Hashtag / chủ đề ──────────────────────────────────────────────────────
  {
    ma: 'ht-chip', nhom: 'hashtag', ten: 'Chip hashtag', moTa: 'Các chip #tag nảy ra lần lượt ở góc trên (mỗi dòng một tag)', chu: ['#docker', '#devops', '#linux'], dai: 4,
    tao: (c) => {
      const b = c.ket(4);
      const tags = c.ts.chu?.filter(Boolean).length ? c.ts.chu!.filter(Boolean).slice(0, 5) : ['#docker', '#devops', '#linux'];
      const co = c.doc ? 40 : 34;
      const pad = co * 0.8;
      let x = c.v.x0 + c.fx(10);
      let y = c.v.y0 + c.fy(co);
      const out: LopTho[] = [];
      tags.forEach((tg, i) => {
        const s = tg.startsWith('#') ? tg : `#${tg}`;
        const w = rongChuUoc(s, co) + pad;
        if (x + c.fx(w) > c.v.x1) { x = c.v.x0 + c.fx(10); y += c.fy(co * 1.9); }
        out.push(chuTD(c, { ten: `Hashtag · ${s.slice(0, 24)}`, noiDung: s, x: x + c.fx(w / 2), y, co, bong: false, mau: i % 2 ? c.m.chu : mauChuTrenNen(c.m.chinh), nen: { bat: true, mau: i % 2 ? c.m.nen : c.m.chinh, doMo: i % 2 ? 0.8 : 1, bo: 40 }, batDau: c.a + i * 0.18, ketThuc: b, hoatHinh: vaoRa('nay', 0.45) }));
        x += c.fx(w + 18);
      });
      return out;
    },
  },
  {
    ma: 'ht-chu-de-go', nhom: 'hashtag', ten: 'Chủ đề gõ chữ', moTa: 'Nhãn "CHỦ ĐỀ" + chủ đề gõ từng chữ, con trỏ nhấp nháy', chu: ['CHỦ ĐỀ', 'Mạng máy tính căn bản'], dai: 4.5,
    tao: (c) => {
      const b = c.ket(4.5);
      const nhan = c.chu(0);
      const t = c.chu(1) || c.chu(0);
      const co = c.coVua(t, c.doc ? 84 : 90, 0.8);
      const x0 = c.v.x0 + c.fx(20);
      const y = c.doc ? 0.3 : 0.32;
      const w = rongChuUoc(t, co);
      return [
        ...(nhan && c.chu(1) ? [chuTD(c, { ten: `Chủ đề · ${nhan}`, noiDung: nhan, neo: 'trai', x: x0, y: y - c.fy(co * 0.95), co: 30, bong: false, mau: c.m.nhan, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('truot-phai', 0.35) })] : []),
        chuTD(c, { ten: `Chủ đề · ${t.slice(0, 24)}`, noiDung: t, neo: 'trai', x: x0, y, co, batDau: c.a + 0.3, ketThuc: b, chuDong: { kieu: 'go-chu', tu: mocDeu(t, 0.18), daiTu: 0.1, mauTu: [], nhoe: false }, hoatHinh: vaoRa('khong') }),
        hinh({ kieu: 'chu-nhat', ten: 'Chủ đề · con trỏ', x: x0 + c.fx(Math.min(w + 20, c.rongPx * 0.9)), y, rong: c.fx(8), cao: c.fy(co * 0.95), mau: c.m.nhan, batDau: c.a + 0.3, ketThuc: b, bieuThuc: { doMo: 'floor(t*2.4) % 2' } }),
      ];
    },
  },
  {
    ma: 'ht-bang-nghieng', nhom: 'hashtag', ten: 'Băng chữ nghiêng', moTa: 'Băng màu nghiêng như nhãn dán, chữ chủ đề in hoa trượt vào', chu: ['MẸO HAY'], dai: 3.5,
    tao: (c) => {
      const b = c.ket(3.5);
      const t = tieuDeIn(c.chu(0));
      const co = c.coVua(t, c.doc ? 76 : 70, 0.55);
      const w = rongChuUoc(t, co) + co * 1.4;
      const x = c.v.x0 + c.fx(w / 2 + 30);
      const y = c.v.y0 + c.fy(co * 1.2);
      return [
        hinh({ kieu: 'chu-nhat', ten: 'Băng · nền', x, y, rong: c.fx(w), cao: c.fy(co * 1.6), mau: c.m.nhan, xoay: -6, bo: 6, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('truot-phai', 0.4) }),
        chuTD(c, { ten: `Băng · ${t.slice(0, 24)}`, noiDung: t, x, y, co, xoay: -6, bong: false, mau: mauChuTrenNen(c.m.nhan), batDau: c.a + 0.12, ketThuc: b, hoatHinh: vaoRa('truot-phai', 0.4) }),
      ];
    },
  },

  // ── Callout chỉ vào màn hình (lớp hình J4) ────────────────────────────────
  {
    ma: 'co-khoanh', nhom: 'callout', ten: 'Khoanh tròn vẽ dần', moTa: 'Vòng elip tự vẽ quanh điểm cần chỉ + nhãn ngắn bên dưới', chu: ['Chỗ này nè'], canDiem: true, dai: 3.5,
    tao: (c) => {
      const b = c.ket(3.5);
      const [px, py] = c.diem;
      const d = c.doc ? 260 : 220;
      const t = c.chu(0);
      const co = c.coVua(t, c.doc ? 46 : 40, 0.6);
      const yNhan = kep(py + c.fy(d / 2 + co), c.v.y0, c.v.y1 - c.fy(co));
      return [
        hinh({ kieu: 'tron', ten: 'Callout · vòng', x: px, y: py, rong: c.fx(d * 1.25), cao: c.fy(d * 0.85), mau: c.m.nhan, mauVien: c.m.nhan, doMoNen: 0, day: 9, xoay: -8, batDau: c.a, ketThuc: b, khoa: veDan(0.6), hoatHinh: { vao: 'khong', daiVao: 0.2, ...ra } }),
        ...(t ? [chuTD(c, { ten: `Callout · ${t.slice(0, 24)}`, noiDung: t, x: kepX(c, px, rongChuUoc(t, co) + co), y: yNhan, co, bong: false, mau: mauChuTrenNen(c.m.nhan), nen: { bat: true, mau: c.m.nhan, doMo: 1, bo: 12 }, batDau: c.a + 0.5, ketThuc: b, hoatHinh: vaoRa('nay', 0.4) })] : []),
      ];
    },
  },
  {
    ma: 'co-mui-ten', nhom: 'callout', ten: 'Mũi tên + nhãn', moTa: 'Nhãn chữ ở chỗ trống, mũi tên cong tự vẽ từ nhãn chỉ vào điểm', chu: ['Bấm vào đây'], canDiem: true, dai: 3.5,
    tao: (c) => {
      const b = c.ket(3.5);
      const [px, py] = c.diem;
      const t = c.chu(0);
      const co = c.coVua(t, c.doc ? 48 : 42, 0.55);
      const wNhan = rongChuUoc(t, co) + co;
      // Nhãn đặt về phía có nhiều chỗ hơn (ngang + dọc), trong vùng an toàn.
      const sangTrai = px > 0.5;
      const lx = kepX(c, px + (sangTrai ? -1 : 1) * c.fx(320), wNhan);
      const ly = kep(py + (py > 0.5 ? -1 : 1) * c.fy(220), c.v.y0 + c.fy(co), c.v.y1 - c.fy(co));
      const dau: [number, number] = [lx + (sangTrai ? 1 : -1) * c.fx(wNhan / 2 + 10), ly];
      const cuoi: [number, number] = [px + (sangTrai ? 1 : -1) * c.fx(30), py + (py > ly ? -1 : 1) * c.fy(30)];
      const giua: [number, number] = [(dau[0] + cuoi[0]) / 2, Math.min(dau[1], cuoi[1]) - c.fy(60)];
      const ds: Array<[number, number]> = [dau, giua, cuoi];
      const xs = ds.map((p) => p[0]); const ys = ds.map((p) => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const rong = Math.max(0.01, x1 - x0); const cao = Math.max(0.005, y1 - y0);
      const xc = (x0 + x1) / 2; const yc = (y0 + y1) / 2;
      return [
        chuTD(c, { ten: `Callout · ${t.slice(0, 24)}`, noiDung: t, x: lx, y: ly, co, bong: false, mau: mauChuTrenNen(c.m.chinh), nen: { bat: true, mau: c.m.chinh, doMo: 1, bo: 14 }, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('phong', 0.35) }),
        hinh({ kieu: 'tu-do', ten: 'Callout · mũi tên', x: xc, y: yc, rong, cao, diem: ds.map((p) => [(p[0] - xc) / rong, (p[1] - yc) / cao]), cong: true, muiDau: true, mau: c.m.chu, mauVien: c.m.chu, doMoNen: 0, day: 8, batDau: c.a + 0.3, ketThuc: b, khoa: veDan(0.55), hoatHinh: { vao: 'khong', daiVao: 0.2, ...ra } }),
      ];
    },
  },
  {
    ma: 'co-khung-dut', nhom: 'callout', ten: 'Khung nét đứt', moTa: 'Khung chữ nhật nét đứt tự vẽ quanh vùng + thẻ chú thích phía trên', chu: ['Lệnh quan trọng'], canDiem: true, dai: 3.5,
    tao: (c) => {
      const b = c.ket(3.5);
      const [px, py] = c.diem;
      const w = c.doc ? 560 : 520;
      const h = c.doc ? 220 : 180;
      const t = c.chu(0);
      const co = c.coVua(t, 34, 0.6);
      const yThe = Math.max(c.v.y0 + c.fy(co), py - c.fy(h / 2 + co * 0.9));
      return [
        hinh({ kieu: 'khung', ten: 'Callout · khung', x: px, y: py, rong: c.fx(w), cao: c.fy(h), mau: c.m.nhan, mauVien: c.m.nhan, doMoNen: 0, day: 6, bo: 14, netDut: 22, batDau: c.a, ketThuc: b, khoa: veDan(0.7), hoatHinh: { vao: 'khong', daiVao: 0.2, ...ra } }),
        ...(t ? [chuTD(c, { ten: `Callout · ${t.slice(0, 24)}`, noiDung: t, x: kepX(c, px, rongChuUoc(t, co) + co), y: yThe, co, bong: false, mau: mauChuTrenNen(c.m.nhan), nen: { bat: true, mau: c.m.nhan, doMo: 1, bo: 8 }, batDau: c.a + 0.55, ketThuc: b, hoatHinh: vaoRa('truot-len', 0.35) })] : []),
      ];
    },
  },
  {
    ma: 'co-tieu-diem', nhom: 'callout', ten: 'Tiêu điểm', moTa: 'Làm tối cả khung trừ một vùng tròn quanh điểm (mặt nạ đảo) + vòng sáng', chu: ['Nhìn vào đây'], canDiem: true, dai: 3.5,
    tao: (c) => {
      const b = c.ket(3.5);
      const [px, py] = c.diem;
      const t = c.chu(0);
      const co = c.coVua(t, c.doc ? 46 : 40, 0.6);
      // Lớp tối VUÔNG theo pixel (cạnh = 2× cạnh dài của khung) ⇒ mặt nạ tròn ra tròn thật ở cả 16:9 lẫn 9:16
      // (mặt nạ theo tỉ lệ hộp lớp — hộp chuẩn hoá 2×2 ở khung dọc là elip đứng).
      const daiPx = Math.max(1 / c.fx(1), 1 / c.fy(1));
      const canh = 2 * daiPx;
      const lo = c.doc ? 300 : 280; // đường kính vùng sáng (px ở khung 1080)
      const coMat = kep(lo / canh, 0.02, 1);
      return [
        hinh({ kieu: 'chu-nhat', ten: 'Nền · tiêu điểm', x: px, y: py, rong: c.fx(canh), cao: c.fy(canh), mau: '#000000', doMoNen: 0.62, batDau: c.a, ketThuc: b, matNa: { hinh: 'tron', mem: 0.25, dao: true, co: coMat }, hoatHinh: vaoRa('mo', 0.4) }),
        hinh({ kieu: 'tron', ten: 'Callout · vòng sáng', x: px, y: py, rong: c.fx(lo * 0.92), cao: c.fy(lo * 0.92), mau: c.m.nhan, mauVien: c.m.nhan, doMoNen: 0, day: 5, batDau: c.a + 0.2, ketThuc: b, khoa: veDan(0.6), hoatHinh: { vao: 'khong', daiVao: 0.2, ...ra } }),
        ...(t ? [chuTD(c, { ten: `Callout · ${t.slice(0, 24)}`, noiDung: t, x: kepX(c, px, rongChuUoc(t, co)), y: kep(py + c.fy(lo / 2 + co), c.v.y0 + c.fy(co), c.v.y1 - c.fy(co)), co, batDau: c.a + 0.5, ketThuc: b, hoatHinh: vaoRa('truot-len', 0.4) })] : []),
      ];
    },
  },

  // ── Đếm ngược / tiến độ ───────────────────────────────────────────────────
  {
    ma: 'dn-3-2-1', nhom: 'dem-nguoc', ten: 'Đếm ngược 3-2-1', moTa: 'Số lớn đập vào mỗi giây, vòng tròn tự vẽ quanh số', chu: ['BẮT ĐẦU!'], dai: 4,
    tao: (c) => {
      const n = Math.round(kep(so(c.ts.tu) ? c.ts.tu : 3, 1, 9));
      const d = c.doc ? 420 : 380;
      const out: LopTho[] = [];
      for (let i = 0; i < n; i += 1) {
        const a = c.a + i;
        out.push(hinh({ kieu: 'tron', ten: `Đếm ngược · vòng ${n - i}`, x: 0.5, y: 0.45, rong: c.fx(d), cao: c.fy(d), mau: c.m.chinh, mauVien: c.m.chinh, doMoNen: 0, day: 14, batDau: a, ketThuc: a + 1, khoa: veDan(0.9), hoatHinh: { vao: 'khong', daiVao: 0.2, ra: 'khong', daiRa: 0.2 } }));
        out.push(chuTD(c, { ten: `Đếm ngược · ${n - i}`, noiDung: String(n - i), x: 0.5, y: 0.45, co: Math.round(d * 0.55), batDau: a, ketThuc: a + 1, hoatHinh: { vao: 'thu', daiVao: 0.35, ra: 'mo', daiRa: 0.15 } }));
      }
      const t = c.chu(0);
      if (t) out.push(chuTD(c, { ten: `Đếm ngược · ${t.slice(0, 24)}`, noiDung: t, x: 0.5, y: 0.45, co: c.coVua(t, 130, 0.85), mau: c.m.nhan, vien: { bat: true, mau: '#000000', day: 5 }, batDau: c.a + n, ketThuc: Math.max(c.ket(n + 1), c.a + n + 0.6), hoatHinh: vaoRa('nay', 0.5) }));
      return out;
    },
  },
  {
    ma: 'dn-tien-do', nhom: 'dem-nguoc', ten: 'Thanh tiến độ', moTa: 'Thanh chạy tới phần trăm đích + số % đếm lên + nhãn bước', chu: ['Bước 2/5 · Cài Docker'], dai: 4,
    tao: (c) => {
      const b = c.ket(4);
      const dich = kep(so(c.ts.den) ? c.ts.den : 40, 1, 100);
      const t = c.chu(0);
      const rong = c.rongPx * 0.8;
      const cao = c.doc ? 30 : 26;
      const x0 = 0.5 - c.fx(rong / 2);
      const y = c.doc ? c.v.y1 - c.fy(110) : c.v.y1 - c.fy(80);
      const day = c.fx(rong * dich / 100);
      const coSo = c.doc ? 48 : 42;
      const coNhan = c.coVua(t, c.doc ? 40 : 36, 0.62);
      return [
        hinh({ kieu: 'chu-nhat', ten: 'Tiến độ · rãnh', x: 0.5, y, rong: c.fx(rong), cao: c.fy(cao), mau: c.m.nen, doMoNen: 0.7, bo: 999, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('mo', 0.3) }),
        hinh({ kieu: 'chu-nhat', ten: 'Tiến độ · thanh', x: x0 + c.fx(6) / 2, y, rong: c.fx(6), cao: c.fy(cao), mau: c.m.chinh, bo: 999, batDau: c.a + 0.2, ketThuc: b, khoa: [{ t: 0, x: x0 + c.fx(6) / 2, rong: Math.max(0.01, c.fx(6)), em: 'vao-ra' }, { t: 1.6, x: x0 + day / 2, rong: Math.max(0.01, day), em: 'vao-ra' }], hoatHinh: { vao: 'khong', daiVao: 0.2, ...ra } }),
        ...(t ? [chuTD(c, { ten: `Tiến độ · ${t.slice(0, 24)}`, noiDung: t, neo: 'trai', x: x0, y: y - c.fy(cao / 2 + coNhan * 0.8), co: coNhan, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('truot-len', 0.35) })] : []),
        chuTD(c, { ten: 'Tiến độ · %', noiDung: '0%', neo: 'phai', x: x0 + c.fx(rong), y: y - c.fy(cao / 2 + coSo * 0.75), co: coSo, mau: c.m.chinh, batDau: c.a + 0.2, ketThuc: b, demSo: { tu: 0, den: dich, thapPhan: 0, truoc: '', sau: '%', dai: 1.6, nhom: false }, hoatHinh: vaoRa('mo', 0.3) }),
      ];
    },
  },

  // ── Outro ─────────────────────────────────────────────────────────────────
  {
    ma: 'ot-cam-on', nhom: 'outro', ten: 'Cảm ơn + ô video', moTa: 'Lời cảm ơn bật từng từ, tên kênh, hai ô "video tiếp theo" tự vẽ khung', chu: ['Cảm ơn bạn đã xem', 'Video tiếp theo', 'Danh sách phát'], dai: 6,
    tao: (c) => {
      const b = c.ket(6);
      const loi = c.chu(0);
      const o1 = c.chu(1);
      const o2 = c.chu(2);
      const co = c.coVua(loi, c.doc ? 88 : 84, 0.85);
      const yLoi = c.doc ? 0.24 : 0.2;
      // Hai ô: 16:9 đặt cạnh nhau, 9:16 xếp chồng.
      const oW = c.doc ? c.rongPx * 0.86 : Math.min(c.rongPx * 0.42, 720);
      const oH = oW * 9 / 16;
      const vt: Array<[number, number]> = c.doc
        ? [[0.5, yLoi + c.fy(co + 60 + oH / 2)], [0.5, yLoi + c.fy(co + 60 + oH * 1.5 + 40)]]
        : [[0.5 - c.fx(oW / 2 + 24), 0.6], [0.5 + c.fx(oW / 2 + 24), 0.6]];
      const out: LopTho[] = [
        hinh({ kieu: 'chu-nhat', ten: 'Nền · outro', x: 0.5, y: 0.5, rong: 1.02, cao: 1.02, mau: c.m.nen, doMoNen: 0.78, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('mo', 0.4) }),
        chuTD(c, { ten: `Outro · ${loi.slice(0, 24)}`, noiDung: loi, x: 0.5, y: yLoi, co, batDau: c.a + 0.1, ketThuc: b, chuDong: { kieu: 'pop-tu', tu: mocDeu(loi, 0.16), daiTu: 0.3, mauTu: [], nhoe: false }, hoatHinh: vaoRa('khong') }),
        chuND(c, { ten: `Outro · ${c.tenKenh.slice(0, 24)}`, noiDung: c.tenKenh, x: 0.5, y: yLoi + c.fy(co * 0.6 + 34), co: c.coVua(c.tenKenh, 36), mau: c.m.nhan, batDau: c.a + 0.7, ketThuc: b, hoatHinh: vaoRa('mo', 0.4) }),
      ];
      [o1, o2].forEach((nh, i) => {
        if (!nh) return;
        const [x, y] = vt[i];
        out.push(hinh({ kieu: 'khung', ten: `Outro · ô ${i + 1}`, x, y, rong: c.fx(oW), cao: c.fy(oH), mau: c.m.chinh, mauVien: c.m.chinh, doMoNen: 0, day: 5, bo: 16, batDau: c.a + 0.9 + i * 0.2, ketThuc: b, khoa: veDan(0.7), hoatHinh: { vao: 'khong', daiVao: 0.2, ...ra } }));
        out.push(chuND(c, { ten: `Outro · ${nh.slice(0, 24)}`, noiDung: nh, x, y, co: c.coVua(nh, 40, 0.4), dam: true, batDau: c.a + 1.3 + i * 0.2, ketThuc: b, hoatHinh: vaoRa('mo', 0.4) }));
      });
      return out;
    },
  },
  {
    ma: 'ot-hen-gap', nhom: 'outro', ten: 'Hẹn gặp lại tối giản', moTa: 'Chữ lớn đập vào, nét gạch vẽ ra, tên trang web màu nhấn', chu: ['Hẹn gặp lại', 'cuongthai.com'], dai: 4,
    tao: (c) => {
      const b = c.ket(4);
      const t = c.chu(0);
      const web = c.chu(1) || c.tenKenh;
      const co = c.coVua(t, c.doc ? 130 : 140, 0.85);
      const y = 0.44;
      return [
        hinh({ kieu: 'chu-nhat', ten: 'Nền · outro', x: 0.5, y: 0.5, rong: 1.02, cao: 1.02, mau: c.m.nen, doMoNen: 0.7, batDau: c.a, ketThuc: b, hoatHinh: vaoRa('mo', 0.4) }),
        chuTD(c, { ten: `Outro · ${t.slice(0, 24)}`, noiDung: t, x: 0.5, y, co, batDau: c.a + 0.1, ketThuc: b, chuDong: { kieu: 'zoom-tu', tu: mocDeu(t, 0.25), daiTu: 0.3, mauTu: [], nhoe: false }, hoatHinh: vaoRa('khong') }),
        hinh({ kieu: 'duong', ten: 'Outro · gạch', x: 0.5, y: y + c.fy(co * 0.7), rong: c.fx(Math.min(360, c.rongPx * 0.6)), cao: c.fy(10), diem: [[-0.5, 0], [0.5, 0]], mau: c.m.nhan, mauVien: c.m.nhan, doMoNen: 0, day: 8, batDau: c.a + 0.7, ketThuc: b, khoa: veDan(0.5), hoatHinh: { vao: 'khong', daiVao: 0.2, ...ra } }),
        ...(web ? [chuND(c, { ten: `Outro · ${web.slice(0, 24)}`, noiDung: web, x: 0.5, y: y + c.fy(co * 0.7 + 66), co: c.coVua(web, 44), dam: true, mau: c.m.nhan, batDau: c.a + 1, ketThuc: b, hoatHinh: vaoRa('truot-len', 0.4) })] : []),
      ];
    },
  },
];

export const MA_THU_VIEN = THU_VIEN_MOTION.map((m) => m.ma);
export const timMauThuVien = (ma: unknown): MauThuVien | undefined => THU_VIEN_MOTION.find((m) => m.ma === ma);

/** Chữ sáng hay tối thì đọc được trên nền `hex` (như `mauChuTren` của motion.ts). */
function mauChuTrenNen(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const sang = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return sang > 0.62 ? '#0b1220' : '#ffffff';
}
/** Ngắt chuỗi thành 2 dòng ở chỗ cân bề rộng nhất (≥ 3 từ và > 12 ký tự; đã có xuống dòng thì giữ). */
export function ngatHaiDong(s: string): string {
  const w = s.split(/\s+/).filter(Boolean);
  if (s.includes('\n') || w.length < 3 || s.length <= 12) return s;
  let tot = 1;
  let lech = Infinity;
  for (let i = 1; i < w.length; i += 1) {
    const d = Math.abs(rongChuUoc(w.slice(0, i).join(' '), 1) - rongChuUoc(w.slice(i).join(' '), 1));
    if (d < lech) { lech = d; tot = i; }
  }
  return `${w.slice(0, tot).join(' ')}\n${w.slice(tot).join(' ')}`;
}
const soDong = (s: string) => s.split('\n').length;

/** Tâm x của khối rộng `wPx` (px ở 1080) quanh `x` nhưng không lọt ra ngoài vùng an toàn. */
function kepX(c: Ctx, x: number, wPx: number): number {
  const nua = c.fx(wPx / 2);
  return kep(x, c.v.x0 + nua, c.v.x1 - nua);
}

/** Nhóm lớp thô của mẫu thư viện `ma` trong khung tỉ lệ R. Mẫu lạ ⇒ []. */
export function taoMauThuVien(ma: string, ts: ThamSoThuVien, R: number): LopTho[] {
  const mau = timMauThuVien(ma);
  if (!mau) return [];
  const r = so(R) && R > 0.2 && R < 5 ? R : 16 / 9;
  const fx = (px: number) => (px * Math.min(r, 1)) / (1080 * r);
  const fy = (px: number) => (px * Math.min(r, 1)) / 1080;
  const v = vungAnToan(r);
  // Khối căn giữa khung ⇒ bề rộng ĐỐI XỨNG quanh 0,5 (vùng dọc lệch phải vì cột nút của app).
  const rongPx = rongGiuaAnToan(r) * (r >= 1 ? 1080 * r : 1080);
  const caoPx = (v.y1 - v.y0) * (r >= 1 ? 1080 : 1080 / r);
  const bm = ts.brand?.mau ?? {};
  const bf = ts.brand?.font ?? {};
  const d = BRAND_MOTION_MAC_DINH;
  const m = {
    chinh: laMau(ts.mau1) ? ts.mau1 : laMau(bm.chinh) ? bm.chinh : d.mau.chinh,
    phu: laMau(bm.phu) ? bm.phu : d.mau.phu,
    nhan: laMau(bm.nhan) ? bm.nhan : d.mau.nhan,
    chu: laMau(bm.chu) ? bm.chu : d.mau.chu,
    nen: laMau(ts.mau2) ? ts.mau2 : laMau(bm.nen) ? bm.nen : d.mau.nen,
  };
  const f = { tieuDe: laFont(bf.tieuDe) ? bf.tieuDe.trim() : d.font.tieuDe, noiDung: laFont(bf.noiDung) ? bf.noiDung.trim() : d.font.noiDung };
  const dsChu = (Array.isArray(ts.chu) ? ts.chu : []).filter((x): x is string => typeof x === 'string').map((x) => x.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120));
  const a = so(ts.batDau) ? Math.max(0, ts.batDau) : 0;
  const diem: [number, number] = Array.isArray(ts.diem) && so(ts.diem[0]) && so(ts.diem[1]) ? [kep(ts.diem[0], v.x0, v.x1), kep(ts.diem[1], v.y0, v.y1)] : [0.62, 0.42];
  const tenKenh = (typeof ts.brand?.ten === 'string' && ts.brand.ten.trim() ? ts.brand.ten.trim() : d.ten).slice(0, 60);
  const c: Ctx = {
    r, doc: r < 0.8, a, fx, fy, v, rongPx, caoPx, m, f, diem, ts, tenKenh,
    ket: (md) => (so(ts.ketThuc) && ts.ketThuc > a + 0.5 ? ts.ketThuc : a + md),
    chu: (i) => dsChu[i] ?? (dsChu.length ? '' : mau.chu[i] ?? ''),
    coVua: (s, coMax, tiLe = 0.9) => Math.max(20, Math.min(coMax, Math.floor((rongPx * tiLe) / Math.max(1e-6, ...(s || 'M').split('\n').map((d) => rongChuUoc(d || 'M', 1)))))),
    ngat: (s) => (r < 0.8 ? ngatHaiDong(s) : s),
  };
  return mau.tao(c);
}
