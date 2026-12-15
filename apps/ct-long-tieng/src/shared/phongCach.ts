/**
 * L2 — HỌC THEO MẪU: "công thức phong cách" (phần THUẦN — schema, gom số đo, áp ⇒ lệnh; test `phongCach.test.ts`).
 *
 * Main (`main/phongCach.ts`) đo thô CỤC BỘ, miễn phí một video / ảnh tham khảo: ffmpeg (điểm đổi khung + độ sáng 10 fps,
 * tiếng 16 kHz), Apple Vision `ctlt-tach-nguoi --hieu` (hộp chữ OCR), thống kê màu Lab trên chính các khung đã giải mã,
 * bắt nhịp JS. Tệp này biến số đo thô thành PRESET (`PhongCach`, có phiên bản schema) rồi thành lệnh của lớp lệnh.
 *
 * CHỈ HỌC PHONG CÁCH: preset chỉ chứa SỐ ĐO (giây/cảnh, vị trí + cỡ tương đối của phụ đề, màu chữ, thống kê Lab, BPM,
 * mức nhạc so giọng, cờ có/không…). KHÔNG lưu khung hình, lời, chữ OCR hay nhạc của mẫu — `chuanHoaPhongCach` chỉ giữ
 * đúng các trường số/enum đã khai, chuỗi tự do duy nhất là tên preset + tên nguồn (tên tệp, cắt 80 ký tự).
 */
import type { CauTg, DuAn } from './duAn';
import type { Lenh } from './lenh';
import { batDauClip, tongDaiChuoi } from './chuoi';
import { catCanh } from './hieuVideo';
import { rgbSangLab, tinhKhopMau, type KhopLab, type ThongKeLab } from './mauLop';
import { PRESET_LOOK } from './look';
import { daiDung } from './toc';
import type { VungAm } from './locLoiBia';

export const SCHEMA_PHONG_CACH = 1;
export const DINH_DANG_PHONG_CACH = 'ctlt-phong-cach';
export const TEP_PHONG_CACH = 'phong-cach.json';
/** Lớp màu dự án do preset tạo (áp lại = thay, không chồng). */
export const ID_LOP_PHONG_CACH = 'phong-cach-mau';
export const TRAN_PRESET = 200;

export type Hop4 = [number, number, number, number];
const tron = (x: number, k = 2): number => Math.round(x * 10 ** k) / 10 ** k;
const kep = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const trungVi = (a: number[]): number => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const phanVi = (a: number[], p: number): number => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const tb = (a: number[]): number => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const hex = (r: number, g: number, b: number): string => `#${[r, g, b].map((x) => Math.round(kep(x, 0, 255)).toString(16).padStart(2, '0')).join('')}`;

// ── Schema preset ─────────────────────────────────────────────────────────────

export interface NhipPC {
  soCanh: number;
  /** Giây / cảnh: trung bình, trung vị, phân vị 10 / 90. */
  giayMoiCanh: { tb: number; trungVi: number; p10: number; p90: number };
  catMoiPhut: number;
  /** Phân bố độ dài cảnh (tỉ lệ 0..1) theo ô: <1 s · 1–2 · 2–4 · 4–8 · ≥8 s. */
  phanBo: [number, number, number, number, number];
  /** Cắt / phút trong 5 s đầu (hook thường dồn cắt). */
  catMoiPhutHook: number;
  /**
   * ĐỔI HÌNH (thay đổi thị giác cục bộ: đồ hoạ hiện ra, đổi slide nhỏ… — đỉnh điểm đổi khung ≥ 0,02 nổi trên nền ±2 s,
   * cách nhau ≥ 0,8 s): giây / lần, trung vị. Video đồ hoạ trên nền đứng yên ít khi "cắt cảnh" toàn khung nhưng đổi
   * hình liên tục — nhịp cảm nhận là số này. null = không đủ dữ liệu.
   */
  giayMoiDoiHinh: number | null;
}
export type KieuChuyenPC = 'cat' | 'mo' | 'den' | 'flash' | 'nhanh';
export interface ChuyenCanhPC {
  /** Tỉ lệ từng kiểu ở các chỗ đổi cảnh (0..1). `nhanh` = whip / zoom nhanh (không phân biệt được hai thứ này). */
  tiLe: Record<KieuChuyenPC, number>;
  chuDao: KieuChuyenPC;
  /** Độ dài chuyển cảnh mềm trung bình (giây; 0 = toàn cắt cứng). */
  daiTB: number;
}
export interface PhuDePC {
  co: boolean;
  /** Tỉ lệ khung lấy mẫu thấy phụ đề. */
  tiLeKhung: number;
  /** Tâm dọc (0 = mép trên, 1 = mép dưới) + tên vùng. */
  viTriY: number;
  viTri: 'tren' | 'giua' | 'duoi';
  /** Cao hộp chữ / cạnh ngắn khung (cỡ TƯƠNG ĐỐI, không phụ thuộc độ phân giải). */
  coTuongDoi: number;
  tuMoiDong: { tb: number; toiDa: number };
  soDong: number;
  /** Tỉ lệ chữ cái viết hoa (0..1). */
  inHoa: number;
  nen: boolean;
  /** Viền chữ tối quanh nét sáng: true / false / null = không đo được (nền sau chữ tối sẵn). */
  vien: boolean | null;
  mauChu: string;
  mauNen: string | null;
  /** Đổi chữ mỗi bao nhiêu giây (trung vị) — phụ đề nảy từng từ ~0,3–0,6 s, câu ~1,5–3 s. */
  giayMoiCum: number;
}
export interface MauPC {
  /** Thống kê Lab (trung bình, độ lệch, phân vị L 5/25/50/75/95) — đủ để khớp màu, không chứa khung hình. */
  lab: { tb: [number, number, number]; lech: [number, number, number]; phanVi: number[] };
  sang: number;
  tuongPhan: number;
  /** Độ bão hoà = chroma Lab trung bình. */
  baoHoa: number;
  /** Nhiệt độ: b* trung bình (+ ấm / − lạnh). */
  nhietDo: number;
  /** Tỉ lệ điểm ảnh gần đen — cao ⇒ video đồ hoạ nền tối (không nên khớp độ sáng lên cảnh quay thật). */
  tiLeToi: number;
  khungDen: '' | '2.39' | '2' | '1.85';
  doHoaToi: boolean;
  lookGanNhat: { ma: string; khoangCach: number } | null;
}
export interface AmPC {
  coNhac: boolean;
  /** Giây nhạc riêng (không lời) / tổng. */
  tiLeNhac: number;
  /** Nhạc/tiếng nền dưới giọng so với giọng (dB, âm); null = không có nền dưới giọng. */
  nhacSoGiongDb: number | null;
  bpm: number | null;
  /** Tỉ lệ chỗ đổi cảnh có tiếng bật mạnh (whoosh / pop — heuristic). */
  sfxODoiCanh: number;
}
export interface CauTrucPC {
  /** Độ dài hook (giây) — tới chỗ nhịp cắt về mức thân bài, hoặc hết chữ lớn đầu video. */
  hookGiay: number;
  chuLonDau: boolean;
  keuGoiCuoi: boolean;
  /** Đoạn kết (giây) tính từ cuối — chỗ có lời kêu gọi / logo; 0 = không rõ. */
  ketGiay: number;
  tocDoNoi: number | null;
}
export interface PhongCach {
  schema: typeof SCHEMA_PHONG_CACH;
  id: string;
  ten: string;
  taoLuc: string;
  suaLuc: string;
  nguon: { loai: 'video' | 'anh' | 'chu' | 'link'; ten: string; thoiLuong: number | null; tiLe: number | null };
  nhip: NhipPC | null;
  chuyenCanh: ChuyenCanhPC | null;
  phuDe: PhuDePC | null;
  mau: MauPC | null;
  am: AmPC | null;
  cauTruc: CauTrucPC | null;
  /** Ghi chú đo (máy sinh, cố định câu chữ — không có nội dung của mẫu). */
  ghiChu: string[];
}

// ── Đo trên khung (thuần, chạy được trong main lẫn test) ──────────────────────

export interface ThongKeKhung { lab: ThongKeLab; chroma: number; toi: number; vienDen: number }

/**
 * Số đo màu một khung RGBA: thống kê Lab (`thongKeLab` của khớp màu), chroma trung bình, tỉ lệ điểm gần đen, dải đen
 * điện ảnh trên/dưới (tỉ lệ chiều cao mỗi bên; 0 = không có).
 */
export function doKhung(rgba: Uint8Array | Uint8ClampedArray, w: number, h: number, buoc = 3): ThongKeKhung {
  const s = [0, 0, 0]; const s2 = [0, 0, 0]; let n = 0; let ch = 0; let toi = 0; let tong = 0;
  const Ls: number[] = [];
  for (let y = 0; y < h; y += buoc) for (let x = 0; x < w; x += buoc) {
    const i = (y * w + x) * 4;
    const r = rgba[i] / 255; const g = rgba[i + 1] / 255; const b = rgba[i + 2] / 255;
    tong += 1;
    const mx = Math.max(r, g, b); const mn = Math.min(r, g, b);
    if (mx < 0.09) toi += 1;
    if (mx > 0.985 || (mn < 0.015 && mx < 0.03)) continue;
    const lab = rgbSangLab(r, g, b);
    for (let k = 0; k < 3; k += 1) { s[k] += lab[k]; s2[k] += lab[k] * lab[k]; }
    ch += Math.hypot(lab[1], lab[2]);
    Ls.push(lab[0]);
    n += 1;
  }
  // Dải đen: số hàng liền từ mép có độ sáng tối đa < 0,07 (một ngôi sao trên nền đồ hoạ là đủ phá dải ⇒ không nhận nhầm).
  const hangToi = (y: number): boolean => { for (let x = 0; x < w; x += 2) { const i = (y * w + x) * 4; if (Math.max(rgba[i], rgba[i + 1], rgba[i + 2]) > 18) return false; } return true; };
  let tren = 0; while (tren < h / 3 && hangToi(tren)) tren += 1;
  let duoi = 0; while (duoi < h / 3 && hangToi(h - 1 - duoi)) duoi += 1;
  const giuaSang = (() => { let c = 0; let m = 0; for (let y = Math.floor(h * 0.4); y < h * 0.6; y += 4) for (let x = 0; x < w; x += 4) { const i = (y * w + x) * 4; m += Math.max(rgba[i], rgba[i + 1], rgba[i + 2]); c += 1; } return c ? m / c / 255 : 0; })();
  const vienDen = Math.abs(tren - duoi) <= Math.max(2, h * 0.01) && giuaSang > 0.12 ? Math.min(tren, duoi) / h : 0;
  if (!n) return { lab: { tb: [50, 0, 0], lech: [1, 1, 1], phanVi: [50, 50, 50, 50, 50], so: 0 }, chroma: 0, toi: tong ? toi / tong : 0, vienDen };
  const m = s.map((x) => x / n) as [number, number, number];
  const lech = s2.map((x, k) => Math.sqrt(Math.max(1e-6, x / n - m[k] ** 2))) as [number, number, number];
  Ls.sort((a, b) => a - b);
  return {
    lab: { tb: m, lech, phanVi: [0.05, 0.25, 0.5, 0.75, 0.95].map((q) => Ls[Math.min(Ls.length - 1, Math.floor(q * Ls.length))]), so: n },
    chroma: ch / n, toi: toi / tong, vienDen,
  };
}

export interface KieuChuDo { mau: [number, number, number]; nen: boolean; mauNen: [number, number, number] | null; vien: boolean | null }

/**
 * Kiểu chữ trong hộp OCR (RGBA khung, hộp chuẩn 0..1 gốc trên-trái), so với VÀNH NGOÀI hộp (nền thật quanh chữ):
 *  - Tấm nền: chia điểm trong hộp 2 cụm theo độ sáng — cụm NHIỀU điểm đều màu (lệch < 0,07) và khác hẳn vành ⇒ có nền;
 *    tiền cảnh = cụm còn lại.
 *  - Không nền: tiền cảnh = điểm khác màu vành ngoài (khoảng cách RGB > 60).
 *  - Trong tiền cảnh: có cả cụm rất tối lẫn cụm sáng (mỗi cụm ≥ 12 %) ⇒ chữ sáng viền tối (kiểu creator); không thì
 *    chữ = cả tiền cảnh. Vành ngoài tối sẵn ⇒ viền tối không phân biệt được với nền ⇒ `vien` = null (nói thật).
 */
export function doKieuChu(rgba: Uint8Array | Uint8ClampedArray, w: number, h: number, hop: Hop4): KieuChuDo | null {
  const x0 = Math.max(0, Math.floor(hop[0] * w)); const y0 = Math.max(0, Math.floor(hop[1] * h));
  const x1 = Math.min(w, Math.ceil((hop[0] + hop[2]) * w)); const y1 = Math.min(h, Math.ceil((hop[1] + hop[3]) * h));
  if (x1 - x0 < 4 || y1 - y0 < 4) return null;
  const sang = (i: number) => (0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2]) / 255;
  const mauTb = (a: number[]): [number, number, number] => { const t = [0, 0, 0]; for (const i of a) for (let k = 0; k < 3; k += 1) t[k] += rgba[i + k]; return t.map((x) => x / Math.max(1, a.length)) as [number, number, number]; };
  const lechSang = (a: number[]) => { const v = a.map(sang); return Math.sqrt(Math.max(0, tb(v.map((x) => x * x)) - tb(v) ** 2)); };
  /** Chia 2 cụm theo độ sáng (k-means 1 chiều). */
  const chia2 = (a: number[]): { toi: number[]; sang: number[] } => {
    let lo = 1; let hi = 0;
    for (const i of a) { const v = sang(i); if (v < lo) lo = v; if (v > hi) hi = v; }
    let c0 = lo; let c1 = hi;
    for (let vong = 0; vong < 8; vong += 1) {
      let s0 = 0; let n0 = 0; let s1 = 0; let n1 = 0;
      for (const i of a) { const v = sang(i); if (Math.abs(v - c0) <= Math.abs(v - c1)) { s0 += v; n0 += 1; } else { s1 += v; n1 += 1; } }
      if (n0) c0 = s0 / n0;
      if (n1) c1 = s1 / n1;
    }
    const ng = (c0 + c1) / 2;
    return { toi: a.filter((i) => sang(i) <= ng), sang: a.filter((i) => sang(i) > ng) };
  };
  const hopDs: number[] = [];
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) hopDs.push((y * w + x) * 4);
  const pad = Math.max(2, Math.round((y1 - y0) / 2));
  const vanh: number[] = [];
  for (let y = Math.max(0, y0 - pad); y < Math.min(h, y1 + pad); y += 2) for (let x = Math.max(0, x0 - pad); x < Math.min(w, x1 + pad); x += 2) {
    if (y >= y0 && y < y1 && x >= x0 && x < x1) continue;
    vanh.push((y * w + x) * 4);
  }
  if (!vanh.length) return null;
  const mauVanh = mauTb(vanh);
  const sangVanh = tb(vanh.map(sang));
  const c = chia2(hopDs);
  const nhieu = c.toi.length >= c.sang.length ? c.toi : c.sang;
  const it = nhieu === c.toi ? c.sang : c.toi;
  const coNen = nhieu.length >= hopDs.length * 0.55 && lechSang(nhieu) < 0.07 && Math.abs(tb(nhieu.map(sang)) - sangVanh) > 0.12;
  const kc = (i: number) => Math.hypot(rgba[i] - mauVanh[0], rgba[i + 1] - mauVanh[1], rgba[i + 2] - mauVanh[2]);
  const tien = coNen ? it : hopDs.filter((i) => kc(i) > 60);
  if (tien.length < 8) return null;
  const t2 = chia2(tien);
  const toiTb = tb(t2.toi.map(sang)); const sangTb = tb(t2.sang.map(sang));
  const vienRo = !coNen && t2.toi.length >= tien.length * 0.12 && t2.sang.length >= tien.length * 0.12 && toiTb < 0.18 && sangTb > 0.45;
  const net = vienRo ? t2.sang : tien;
  // Lõi nét (nửa xa nền / tấm nền hơn) — mép nét lẫn khử răng cưa với nền / viền làm màu đục đi.
  const goc = coNen ? mauTb(nhieu) : mauVanh;
  const kcG = (i: number) => Math.hypot(rgba[i] - goc[0], rgba[i + 1] - goc[1], rgba[i + 2] - goc[2]);
  const kcNet = net.map(kcG).sort((p, q) => p - q);
  const nguongLoi = kcNet[Math.floor(kcNet.length / 2)];
  const loi = net.filter((i) => kcG(i) >= nguongLoi);
  const mau = mauTb(loi.length >= 4 ? loi : net);
  const chuSang = (0.2126 * mau[0] + 0.7152 * mau[1] + 0.0722 * mau[2]) / 255 > 0.45;
  const vien = vienRo ? true : coNen ? false : chuSang && sangVanh > 0.25 ? false : null;
  return { mau, nen: coNen, mauNen: coNen ? mauTb(nhieu) : null, vien };
}

// ── Số đo thô ⇒ preset ────────────────────────────────────────────────────────

/** Một dòng chữ OCR đã đo — CHỈ số (chữ gốc bỏ ngay ở main; `khoa` = băm ngắn để biết chữ có đổi không). */
export interface DongChuDo { hop: Hop4; tin: number; soTu: number; soChuCai: number; soHoa: number; khoa: string; kieu: KieuChuDo | null }
export interface KhungDoPC { t: number; mau: ThongKeKhung; chu: DongChuDo[]; cta: boolean }
export interface DiemDoi { t: number; s: number; y: number }
export interface DoThoPhongCach {
  laAnh: boolean;
  thoiLuong: number;
  rong: number;
  cao: number;
  /** Điểm đổi khung (scene score 0..1) + độ sáng trung bình (YAVG 0..255) mỗi khung ở 10 fps. */
  diem: DiemDoi[];
  khung: KhungDoPC[];
  am: { db: ArrayLike<number>; khung: number; vung: VungAm[]; bpm: number | null } | null;
  loi: { tocDo: number | null; ctaCuoi: boolean } | null;
}

/** Nhịp cắt từ điểm đổi khung (dùng lại `catCanh` của L1). */
export function doNhip(diem: DiemDoi[], tong: number): { nhip: NhipPC | null; cat: number[] } {
  if (tong < 2 || diem.length < 10) return { nhip: null, cat: [] };
  const canh = catCanh(diem.map((d) => ({ t: d.t, s: d.s })), tong);
  const cat = canh.slice(1).map((c) => c.a);
  const dai = canh.map((c) => c.b - c.a);
  const o = [0, 0, 0, 0, 0];
  for (const x of dai) o[x < 1 ? 0 : x < 2 ? 1 : x < 4 ? 2 : x < 8 ? 3 : 4] += 1;
  const hook = Math.min(5, tong);
  return {
    cat,
    nhip: {
      soCanh: canh.length,
      giayMoiCanh: { tb: tron(tb(dai)), trungVi: tron(trungVi(dai)), p10: tron(phanVi(dai, 0.1)), p90: tron(phanVi(dai, 0.9)) },
      catMoiPhut: tron((cat.length / tong) * 60, 1),
      phanBo: o.map((x) => tron(x / dai.length)) as NhipPC['phanBo'],
      catMoiPhutHook: tron((cat.filter((t) => t < hook).length / hook) * 60, 1),
      giayMoiDoiHinh: giayDoiHinh(diem),
    },
  };
}

/** Giây / lần đổi hình (trung vị khoảng cách giữa các đỉnh điểm đổi khung ≥ 0,02, ≥ 3× nền ±2 s, cách ≥ 0,8 s). */
export function giayDoiHinh(diem: DiemDoi[]): number | null {
  const dinh: number[] = [];
  for (let i = 0; i < diem.length; i += 1) {
    const { t, s } = diem[i];
    if (s < 0.02 || (i > 0 && diem[i - 1].s > s) || (i + 1 < diem.length && diem[i + 1].s > s)) continue;
    const quanh = diem.filter((x) => Math.abs(x.t - t) <= 2 && x !== diem[i]).map((x) => x.s);
    if (quanh.length && s < 3 * trungVi(quanh)) continue;
    if (dinh.length && t - dinh[dinh.length - 1] < 0.8) continue;
    dinh.push(t);
  }
  if (dinh.length < 3) return null;
  return tron(trungVi(dinh.slice(1).map((t, i) => t - dinh[i])));
}

/**
 * Kiểu chuyển cảnh ở mỗi chỗ cắt, từ hình dạng chuỗi điểm đổi khung (10 fps) ±0,6 s quanh chỗ cắt:
 * gai 1 khung ⇒ cắt cứng; dâng ≥ 3 khung, đỉnh thấp ⇒ mờ (dissolve); độ sáng tụt gần đen ⇒ qua đen; độ sáng vọt ⇒ chớp
 * trắng; dâng ≥ 2 khung, đỉnh cao ⇒ nhanh (whip / zoom nhanh).
 */
export function phanLoaiChuyen(diem: DiemDoi[], cat: number[]): ChuyenCanhPC | null {
  if (!cat.length) return null;
  const dem: Record<KieuChuyenPC, number> = { cat: 0, mo: 0, den: 0, flash: 0, nhanh: 0 };
  const daiMem: number[] = [];
  for (const t of cat) {
    const quanh = diem.filter((d) => Math.abs(d.t - t) <= 0.6);
    const xa = diem.filter((d) => Math.abs(d.t - t) > 0.6 && Math.abs(d.t - t) <= 2).map((d) => d.s);
    if (quanh.length < 3) { dem.cat += 1; continue; }
    const dinh = Math.max(...quanh.map((d) => d.s));
    const nen = Math.max(0.004, trungVi(xa.length ? xa : [0]) * 3);
    const cao = quanh.filter((d) => d.s > Math.max(nen, dinh * 0.3)).length;
    const yNen = trungVi(diem.filter((d) => Math.abs(d.t - t) > 0.6 && Math.abs(d.t - t) <= 2).map((d) => d.y));
    const yMin = Math.min(...quanh.map((d) => d.y));
    const yMax = Math.max(...quanh.map((d) => d.y));
    let k: KieuChuyenPC;
    if (Number.isFinite(yNen) && yMin < 16 && yNen > 40) k = 'den';
    else if (Number.isFinite(yNen) && yMax > 200 && yMax - yNen > 70) k = 'flash';
    else if (cao <= 1) k = 'cat';
    else if (dinh < 0.3 && cao >= 3) k = 'mo';
    else if (cao >= 2 && dinh >= 0.3) k = 'nhanh';
    else k = 'cat';
    dem[k] += 1;
    if (k !== 'cat') daiMem.push(cao / 10);
  }
  const n = cat.length;
  const tiLe = Object.fromEntries(Object.entries(dem).map(([k, v]) => [k, tron(v / n)])) as Record<KieuChuyenPC, number>;
  const chuDao = (Object.keys(dem) as KieuChuyenPC[]).reduce((a, b) => (dem[b] > dem[a] ? b : a), 'cat');
  return { tiLe, chuDao, daiTB: daiMem.length ? tron(tb(daiMem)) : 0 };
}

/**
 * Phụ đề từ hộp OCR: dòng ở giữa khung theo chiều ngang (|tâm x − 0,5| ≤ 0,15), ≤ 8 từ, cao 1,2–15 % ⇒ ứng viên; gom
 * theo dải dọc 0,06 — dải có mặt ở ≥ 25 % khung VÀ chữ đổi thường xuyên (≥ 30 % số lần thấy) là phụ đề. Chữ đồ hoạ
 * đứng yên (tiêu đề, nhãn sơ đồ) không đổi ⇒ không bị nhận nhầm.
 */
export function gomPhuDe(khung: KhungDoPC[], rong: number, cao: number): PhuDePC | null {
  if (!khung.length) return null;
  const ngan = Math.min(rong, cao) || 1;
  const ung = khung.map((k) => k.chu.filter((c) => c.tin >= 0.3 && Math.abs(c.hop[0] + c.hop[2] / 2 - 0.5) <= 0.15 && c.hop[2] <= 0.9 && c.soTu >= 1 && c.soTu <= 8 && c.hop[3] >= 0.012 && c.hop[3] <= 0.15));
  const dai = new Map<number, number>();
  ung.forEach((ds) => { for (const b of new Set(ds.map((c) => Math.floor((c.hop[1] + c.hop[3] / 2) / 0.06)))) dai.set(b, (dai.get(b) ?? 0) + 1); });
  if (!dai.size) return null;
  const [bTot, soKhung] = [...dai.entries()].sort((x, y) => y[1] - x[1])[0];
  const trong = (c: DongChuDo) => Math.abs(Math.floor((c.hop[1] + c.hop[3] / 2) / 0.06) - bTot) <= 1;
  const thay = ung.map((ds, i) => ({ t: khung[i].t, ds: ds.filter(trong) })).filter((x) => x.ds.length);
  const tiLeKhung = soKhung / khung.length;
  let doi = 0;
  const mocDoi: number[] = [];
  for (let i = 1; i < thay.length; i += 1) {
    const a = thay[i - 1].ds.map((c) => c.khoa).sort().join('|');
    const b = thay[i].ds.map((c) => c.khoa).sort().join('|');
    if (a !== b) { doi += 1; mocDoi.push(thay[i].t); }
  }
  const tiLeDoi = thay.length > 1 ? doi / (thay.length - 1) : 0;
  if (khung.length >= 4 && (tiLeKhung < 0.25 || tiLeDoi < 0.3)) return null;
  const ds = thay.flatMap((x) => x.ds);
  const yTam = trungVi(ds.map((c) => c.hop[1] + c.hop[3] / 2));
  const coTd = trungVi(ds.map((c) => (c.hop[3] * cao) / ngan));
  const chuCai = ds.reduce((s, c) => s + c.soChuCai, 0);
  const kieu = ds.map((c) => c.kieu).filter((k): k is KieuChuDo => !!k);
  const kenh = (k: 0 | 1 | 2) => trungVi(kieu.map((x) => x.mau[k]));
  const nen = kieu.filter((k) => k.nen).length > kieu.length / 2;
  const vienDo = kieu.filter((k) => k.vien !== null);
  const nenMau = kieu.filter((k) => k.mauNen);
  const khoang = mocDoi.slice(1).map((t, i) => t - mocDoi[i]);
  const buocMau = khung.length > 1 ? (khung[khung.length - 1].t - khung[0].t) / (khung.length - 1) : 1;
  return {
    co: true,
    tiLeKhung: tron(tiLeKhung),
    viTriY: tron(yTam, 3),
    viTri: yTam < 0.34 ? 'tren' : yTam < 0.62 ? 'giua' : 'duoi',
    coTuongDoi: tron(coTd, 4),
    tuMoiDong: { tb: tron(tb(ds.map((c) => c.soTu)), 1), toiDa: Math.max(...ds.map((c) => c.soTu)) },
    soDong: Math.max(1, Math.round(trungVi(thay.map((x) => x.ds.length)))),
    inHoa: chuCai ? tron(ds.reduce((s, c) => s + c.soHoa, 0) / chuCai) : 0,
    nen,
    vien: vienDo.length >= 3 ? vienDo.filter((k) => k.vien).length > vienDo.length / 2 : null,
    mauChu: kieu.length ? hex(kenh(0), kenh(1), kenh(2)) : '#ffffff',
    mauNen: nen && nenMau.length ? hex(trungVi(nenMau.map((k) => k.mauNen![0])), trungVi(nenMau.map((k) => k.mauNen![1])), trungVi(nenMau.map((k) => k.mauNen![2]))) : null,
    // Đổi chữ nhanh hơn bước lấy mẫu thì không đo được chính xác — sàn = bước lấy mẫu.
    giayMoiCum: tron(khoang.length ? Math.max(buocMau, trungVi(khoang)) : buocMau),
  };
}

/** Đặc trưng của từng look sẵn có — [L trung bình, độ lệch L, chroma, b*, khung đen] (ước lượng bằng mắt, không đo). */
export const DAC_TRUNG_LOOK: Record<string, [number, number, number, number, string]> = {
  cinematic: [45, 24, 18, 4, '2.39'],
  'vlog-am': [62, 18, 22, 12, ''],
  'tech-toi': [32, 20, 16, -10, ''],
  'phim-am': [48, 18, 16, 10, '1.85'],
  'phim-lanh': [55, 18, 12, -6, ''],
  moody: [38, 16, 9, 0, '2'],
  'bac-au': [68, 14, 9, -2, ''],
  'den-trang': [50, 24, 1.5, 0, '2.39'],
};

export function lookGanNhat(m: Pick<MauPC, 'sang' | 'tuongPhan' | 'baoHoa' | 'nhietDo' | 'khungDen'>): { ma: string; khoangCach: number } | null {
  let tot: { ma: string; khoangCach: number } | null = null;
  for (const [ma, [L, sd, c, b, kd]] of Object.entries(DAC_TRUNG_LOOK)) {
    if (!(ma in PRESET_LOOK)) continue;
    const d = Math.hypot((m.sang - L) / 12, (m.tuongPhan - sd) / 6, (m.baoHoa - c) / 6, (m.nhietDo - b) / 6) + (m.khungDen === kd ? 0 : 0.5);
    if (!tot || d < tot.khoangCach) tot = { ma, khoangCach: tron(d) };
  }
  return tot;
}

export function gomMau(khung: KhungDoPC[]): MauPC | null {
  const ds = khung.filter((k) => k.mau.lab.so > 0);
  if (!ds.length) return null;
  const n = ds.reduce((a, k) => a + k.mau.lab.so, 0);
  const m = [0, 1, 2].map((k) => ds.reduce((a, x) => a + x.mau.lab.tb[k] * x.mau.lab.so, 0) / n) as [number, number, number];
  const lech = [0, 1, 2].map((k) => Math.sqrt(ds.reduce((a, x) => a + (x.mau.lab.lech[k] ** 2 + (x.mau.lab.tb[k] - m[k]) ** 2) * x.mau.lab.so, 0) / n)) as [number, number, number];
  const pv = [0, 1, 2, 3, 4].map((k) => ds.reduce((a, x) => a + x.mau.lab.phanVi[k] * x.mau.lab.so, 0) / n);
  const vd = trungVi(khung.map((k) => k.mau.vienDen));
  const rong = 16 / 9;
  // Dải đen h mỗi bên trên khung 16:9 ⇒ tỉ lệ hình còn lại = rộng / (1 − 2h).
  const tl = vd > 0.03 ? rong / (1 - 2 * vd) : 0;
  const khungDen: MauPC['khungDen'] = !tl ? '' : Math.abs(tl - 2.39) < 0.15 ? '2.39' : Math.abs(tl - 2) < 0.1 ? '2' : Math.abs(tl - 1.85) < 0.06 ? '1.85' : tl > 2.2 ? '2.39' : '';
  const tiLeToi = tron(tb(khung.map((k) => k.mau.toi)));
  const baoHoa = tron(tb(ds.map((k) => k.mau.chroma)), 1);
  const base = { sang: tron(m[0], 1), tuongPhan: tron(lech[0], 1), baoHoa, nhietDo: tron(m[2], 1), khungDen };
  return {
    lab: { tb: m.map((x) => tron(x, 2)) as [number, number, number], lech: lech.map((x) => tron(x, 2)) as [number, number, number], phanVi: pv.map((x) => tron(x, 1)) },
    ...base,
    tiLeToi,
    doHoaToi: tiLeToi > 0.5,
    lookGanNhat: lookGanNhat(base),
  };
}

/** Âm: có nhạc, mức nền dưới giọng, BPM, tiếng bật ở chỗ đổi cảnh. */
export function gomAm(am: DoThoPhongCach['am'], cat: number[], tong: number): AmPC | null {
  if (!am || !am.db.length) return null;
  const db = Array.from(am.db);
  const k = am.khung;
  const giayNhac = am.vung.filter((v) => v.loai === 'nhac').reduce((s, v) => s + v.b - v.a, 0);
  const san = phanVi(db, 0.03);
  const trongNoi: number[] = [];
  for (const v of am.vung.filter((x) => x.loai === 'noi')) for (let i = Math.floor(v.a / k); i < Math.min(db.length, Math.ceil(v.b / k)); i += 1) trongNoi.push(db[i]);
  let nhacSoGiongDb: number | null = null;
  if (trongNoi.length > 60) {
    const giong = phanVi(trongNoi, 0.75);
    const day = phanVi(trongNoi, 0.1);
    // Đáy giữa các âm tiết cao hơn hẳn sàn ồn ⇒ có nền liên tục dưới giọng.
    if (day > san + 10 && day > -50) nhacSoGiongDb = tron(day - giong, 1);
  }
  let sfx = 0;
  for (const t of cat) {
    const truoc = db.slice(Math.max(0, Math.floor((t - 0.6) / k)), Math.max(0, Math.floor((t - 0.2) / k)));
    const tai = db.slice(Math.max(0, Math.floor((t - 0.12) / k)), Math.min(db.length, Math.ceil((t + 0.15) / k)));
    if (truoc.length < 3 || !tai.length) continue;
    const batDauNoi = am.vung.some((v) => v.loai === 'noi' && Math.abs(v.a - t) < 0.15);
    if (!batDauNoi && Math.max(...tai) - trungVi(truoc) >= 9) sfx += 1;
  }
  return {
    coNhac: giayNhac >= 3 || nhacSoGiongDb !== null,
    tiLeNhac: tron(giayNhac / Math.max(1, tong)),
    nhacSoGiongDb,
    bpm: am.bpm ? Math.round(am.bpm) : null,
    sfxODoiCanh: cat.length ? tron(sfx / cat.length) : 0,
  };
}

/** Cấu trúc hook – thân – kết. */
export function gomCauTruc(tho: DoThoPhongCach, cat: number[], nhip: NhipPC | null, pd: PhuDePC | null = null): CauTrucPC | null {
  const tong = tho.thoiLuong;
  if (tho.laAnh || tong < 3) return null;
  const ngan = Math.min(tho.rong, tho.cao) || 1;
  // Chữ lớn = cao ≥ 7 % cạnh ngắn hiện trong 1,5 s đầu (hook đọc được ngay), TRỪ dòng phụ đề (cùng dải với phụ đề và không to hơn hẳn nó).
  const laPhuDe = (c: DongChuDo, h: number) => !!pd && Math.abs(c.hop[1] + c.hop[3] / 2 - pd.viTriY) < 0.07 && h < pd.coTuongDoi * 1.4;
  const coLon = (k: KhungDoPC) => k.chu.some((c) => { const h = (c.hop[3] * tho.cao) / ngan; return h >= 0.07 && c.tin >= 0.3 && !laPhuDe(c, h); });
  const dau = tho.khung.filter((k) => k.t <= 1.5);
  const chuLonDau = dau.some(coLon);
  let hook = Math.min(3, tong);
  if (chuLonDau) {
    // Chữ lớn đầu video kéo tới đâu (khung liền cuối cùng còn chữ lớn), trần 8 s.
    let t = 0;
    for (const k of tho.khung) { if (k.t > 8) break; if (coLon(k)) t = k.t; else if (k.t > 3) break; }
    hook = Math.max(hook, Math.min(8, t + 0.5));
  } else if (nhip && cat.length >= 3) {
    // Cắt dồn đầu video: hook kết ở chỗ cắt đầu tiên mà khoảng cắt kế tiếp dài hơn trung vị.
    const ds = [0, ...cat];
    for (let i = 1; i < ds.length - 1 && ds[i] <= 8; i += 1) if (ds[i + 1] - ds[i] > nhip.giayMoiCanh.trungVi) { hook = Math.max(1.5, Math.min(5, ds[i])); break; }
  }
  const cuoi = tho.khung.filter((k) => k.t >= tong * 0.82);
  const ctaOcr = cuoi.filter((k) => k.cta);
  const keuGoiCuoi = ctaOcr.length > 0 || !!tho.loi?.ctaCuoi;
  const ketGiay = ctaOcr.length ? tron(tong - Math.min(...ctaOcr.map((k) => k.t)), 1) : 0;
  return { hookGiay: tron(hook, 1), chuLonDau, keuGoiCuoi, ketGiay, tocDoNoi: tho.loi?.tocDo ?? null };
}

const taoId = (ten: string): string => `pc-${ten.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'mau'}-${Date.now().toString(36)}`;

/** Số đo thô ⇒ preset (chỉ số đo). */
export function taoPhongCach(tho: DoThoPhongCach, meta: { ten: string; nguon: PhongCach['nguon']['loai']; tenNguon: string }): PhongCach {
  const { nhip, cat } = tho.laAnh ? { nhip: null, cat: [] as number[] } : doNhip(tho.diem, tho.thoiLuong);
  const ghiChu: string[] = [];
  const mau = gomMau(tho.khung);
  const pd0 = gomPhuDe(tho.khung, tho.rong, tho.cao);
  // Ảnh tĩnh: không có nhịp đổi chữ (khoảng giữa các ẢNH không phải giây) ⇒ mức câu mặc định 2 s, không suy ra "nảy từ".
  const phuDe = pd0 && tho.laAnh ? { ...pd0, giayMoiCum: 2 } : pd0;
  if (!phuDe) ghiChu.push('Không thấy phụ đề cháy vào hình (dòng chữ giữa khung đổi liên tục).');
  if (mau?.doHoaToi) ghiChu.push('Mẫu là đồ hoạ nền tối ⇒ khi áp chỉ khớp sắc màu (a/b), không kéo độ sáng cảnh quay theo.');
  if (!tho.laAnh && !tho.am) ghiChu.push('Mẫu không có tiếng.');
  const now = new Date().toISOString();
  return chuanHoaPhongCach({
    schema: SCHEMA_PHONG_CACH, id: taoId(meta.ten), ten: meta.ten, taoLuc: now, suaLuc: now,
    nguon: { loai: meta.nguon, ten: meta.tenNguon, thoiLuong: tho.laAnh ? null : tron(tho.thoiLuong, 1), tiLe: tho.cao ? tron(tho.rong / tho.cao, 3) : null },
    nhip, chuyenCanh: tho.laAnh ? null : phanLoaiChuyen(tho.diem, cat), phuDe, mau, am: gomAm(tho.am, cat, tho.thoiLuong), cauTruc: gomCauTruc(tho, cat, nhip, phuDe), ghiChu,
  })!;
}

// ── Mô tả bằng chữ ⇒ preset (từ khoá, không AI) ───────────────────────────────

/**
 * Tên kiểu creator quen ⇒ từ khoá phong cách (CHỈ mô tả cách dựng — nhịp, kiểu chữ, màu, nhạc — không chép gì của kênh).
 * Ghép vào SAU mô tả, nên từ khoá người dùng nói rõ ("nhịp chậm") vẫn được xét trước theo thứ tự ưu tiên bên dưới.
 */
const thoatRegex = (w: string): string => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const KIEU_QUEN: Array<[string[], string]> = [
  [['mrbeast', 'mr beast', 'mr. beast'], 'cắt rất nhanh, chữ to in hoa viền, màu tươi sáng, nhạc sôi động, zoom nhanh, sfx'],
  [['hormozi'], 'nhanh, phụ đề từng từ in hoa giữa viền, nhạc nền'],
];

/** Ý tưởng bằng lời ("nhịp nhanh, phụ đề vàng in hoa giữa màn hình, màu ấm điện ảnh") ⇒ phần preset đoán được. */
export function phongCachTuMoTa(moTa: string): Partial<Pick<PhongCach, 'nhip' | 'phuDe' | 'mau' | 'chuyenCanh' | 'am'>> {
  let s = moTa.toLowerCase().normalize('NFC');
  // Khớp NGUYÊN TỪ (không khớp chuỗi con): "to" không khớp "toàn", "sub" không khớp "subscribe", "tối" không khớp "tối giản".
  const tu = (w: string) => new RegExp(`(?:^|[^\\p{L}\\p{N}])${thoatRegex(w)}(?=$|[^\\p{L}\\p{N}])`, 'u');
  const co = (...w: string[]) => w.some((x) => tu(x).test(s));
  // Từ ghép mang nghĩa khác: "tối giản" / "tối ưu" không phải màu tối, "sáng tạo" không phải màu sáng.
  s = s.replace(/tối (giản|ưu)|sáng (tạo|kiến)/gu, ' ');
  for (const [ten, them] of KIEU_QUEN) if (co(...ten)) s = `${s}, ${them}`;
  const ra: Partial<Pick<PhongCach, 'nhip' | 'phuDe' | 'mau' | 'chuyenCanh' | 'am'>> = {};
  const giay = co('rất nhanh', 'dồn dập', 'very fast', 'siêu nhanh') ? 0.9
    : co('nhanh', 'fast', 'tiktok', 'reels', 'shorts') ? 1.6
      : co('chậm', 'thư thả', 'slow', 'điện ảnh', 'cinematic') ? 5
        : co('nhẹ nhàng', 'thong thả', 'thư giãn', 'chill', 'calm') ? 4 : null;
  if (giay) ra.nhip = { soCanh: 0, giayMoiCanh: { tb: giay, trungVi: giay, p10: giay * 0.6, p90: giay * 1.6 }, catMoiPhut: tron(60 / giay, 1), phanBo: [0, 0, 0, 0, 0], catMoiPhutHook: tron(60 / giay, 1), giayMoiDoiHinh: giay };
  // "chữ vàng to" cũng là kiểu chữ trên hình (người dùng ít khi nói "phụ đề"); "không phụ đề" / "không chữ" ⇒ bỏ.
  const khongChu = co('không phụ đề', 'không có phụ đề', 'không chữ', 'không có chữ', 'no captions', 'no subtitles');
  if (!khongChu && co('phụ đề', 'caption', 'captions', 'sub', 'subtitle', 'subtitles', 'chữ', 'text')) {
    const mau = co('vàng', 'yellow') ? '#ffd400' : co('xanh lá', 'green') ? '#38e07b' : co('đỏ', 'red') ? '#ff3b3b' : '#ffffff';
    const viTri: PhuDePC['viTri'] = co('giữa', 'center', 'middle') ? 'giua' : co('trên', 'top') ? 'tren' : 'duoi';
    const tungTu = co('từng từ', 'word by word', 'nảy');
    ra.phuDe = {
      co: true, tiLeKhung: 1, viTriY: viTri === 'giua' ? 0.55 : viTri === 'tren' ? 0.18 : 0.8, viTri,
      coTuongDoi: co('to', 'lớn', 'big', 'bự') ? 0.07 : co('nhỏ', 'small') ? 0.035 : 0.05,
      tuMoiDong: { tb: tungTu ? 1.5 : 5, toiDa: tungTu ? 3 : 8 }, soDong: 1, inHoa: co('in hoa', 'viết hoa', 'caps', 'uppercase') ? 1 : 0,
      nen: co('nền', 'box', 'background'), vien: co('viền', 'outline') ? true : null, mauChu: mau, mauNen: null, giayMoiCum: tungTu ? 0.4 : 2,
    };
  }
  const nhietDo = co('ấm', 'warm') ? 12 : co('lạnh', 'cool', 'cold') ? -8 : null;
  const khungDen: MauPC['khungDen'] = co('điện ảnh', 'cinematic', 'khung đen') ? '2.39' : '';
  if (nhietDo !== null || khungDen || co('đen trắng', 'black and white', 'tối', 'moody', 'sáng', 'tươi')) {
    const sang = co('tối', 'moody', 'dark') ? 35 : co('sáng', 'bright', 'tươi') ? 64 : 52;
    const baoHoa = co('đen trắng', 'black and white') ? 1.5 : co('tươi', 'rực', 'vivid') ? 26 : co('nhạt', 'bạc màu', 'moody') ? 9 : 16;
    const base = { sang, tuongPhan: co('tương phản', 'contrast', 'điện ảnh') ? 24 : 18, baoHoa, nhietDo: nhietDo ?? 0, khungDen };
    ra.mau = { lab: { tb: [sang, 0, nhietDo ?? 0], lech: [base.tuongPhan, baoHoa * 0.6, baoHoa * 0.6], phanVi: [sang - 35, sang - 15, sang, sang + 15, sang + 30] }, ...base, tiLeToi: 0, doHoaToi: false, lookGanNhat: lookGanNhat(base) };
  }
  if (co('mờ dần', 'dissolve', 'crossfade')) ra.chuyenCanh = { tiLe: { cat: 0, mo: 1, den: 0, flash: 0, nhanh: 0 }, chuDao: 'mo', daiTB: 0.5 };
  else if (co('whip', 'zoom nhanh', 'chuyển cảnh nhanh')) ra.chuyenCanh = { tiLe: { cat: 0, mo: 0, den: 0, flash: 0, nhanh: 1 }, chuDao: 'nhanh', daiTB: 0.3 };
  else if (co('cắt cứng', 'jump cut', 'cắt thẳng')) ra.chuyenCanh = { tiLe: { cat: 1, mo: 0, den: 0, flash: 0, nhanh: 0 }, chuDao: 'cat', daiTB: 0 };
  // Nhạc: chỉ khi mô tả NÓI tới nhạc. BPM theo tính từ; nền dưới giọng là mức gợi ý (áp chỉ chỉnh khi dự án đã có nhạc).
  const khongNhac = co('không nhạc', 'không có nhạc', 'no music');
  if (!khongNhac && co('nhạc', 'music', 'beat', 'edm', 'lofi', 'lo-fi')) {
    const soi = co('sôi động', 'upbeat', 'năng lượng', 'energetic', 'edm', 'remix', 'dồn dập');
    const em = co('nhẹ nhàng', 'chill', 'lofi', 'lo-fi', 'acoustic', 'thư giãn', 'êm', 'calm');
    ra.am = {
      coNhac: true, tiLeNhac: 0, nhacSoGiongDb: soi ? -14 : em ? -20 : -17, bpm: soi ? 128 : em ? 85 : null,
      sfxODoiCanh: co('sfx', 'whoosh', 'hiệu ứng âm thanh', 'tiếng động') ? 0.5 : 0,
    };
  } else if (co('sfx', 'whoosh', 'hiệu ứng âm thanh')) {
    ra.am = { coNhac: false, tiLeNhac: 0, nhacSoGiongDb: null, bpm: null, sfxODoiCanh: 0.5 };
  }
  return ra;
}

// ── Chuẩn hoá (chỉ giữ trường số / enum đã khai — nội dung lạ bị bỏ) ──────────

const so = (v: unknown, md: number, lo: number, hi: number): number => (typeof v === 'number' && Number.isFinite(v) ? kep(v, lo, hi) : md);
const soN = (v: unknown, lo: number, hi: number): number | null => (typeof v === 'number' && Number.isFinite(v) ? kep(v, lo, hi) : null);
const obj = (v: unknown): Record<string, unknown> | null => (typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : null);
const laHex = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const chuNgan = (v: unknown, n: number, md: string): string => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) || md : md);
const motTrong = <T extends string>(v: unknown, ds: readonly T[], md: T): T => (ds.includes(v as T) ? (v as T) : md);
const KIEU_CHUYEN: readonly KieuChuyenPC[] = ['cat', 'mo', 'den', 'flash', 'nhanh'];

/**
 * Tên không trùng trong danh sách preset: học hai lần cùng tên (vd hai mô tả cùng ra "Từ mô tả", hay học lại một link)
 * ⇒ "Tên (2)", "Tên (3)"… — để người dùng / AI chọn đúng bản khi `ap` / `doi_ten` / `xoa` theo tên.
 * `boQuaId` = chính preset đang lưu (lưu lại cùng id không tự đổi tên của nó).
 */
export function tenKhongTrung(ten: string, ds: ReadonlyArray<{ id: string; ten: string }>, boQuaId?: string): string {
  const goc = ten.trim().replace(/ \(\d+\)$/, '');
  const daCo = new Set(ds.filter((x) => x.id !== boQuaId).map((x) => x.ten.trim().toLowerCase()));
  if (!daCo.has(ten.trim().toLowerCase())) return ten.trim();
  for (let i = 2; i < 1000; i += 1) {
    const thu = `${goc} (${i})`;
    if (!daCo.has(thu.toLowerCase())) return thu;
  }
  return `${goc} (${Date.now()})`;
}

export function chuanHoaPhongCach(v: unknown): PhongCach | null {
  const o = obj(v);
  if (!o || o.schema !== SCHEMA_PHONG_CACH) return null;
  const ng = obj(o.nguon) ?? {};
  const nh = obj(o.nhip);
  const gmc = obj(nh?.giayMoiCanh) ?? {};
  const cc = obj(o.chuyenCanh);
  const tl = obj(cc?.tiLe) ?? {};
  const pd = obj(o.phuDe);
  const tmd = obj(pd?.tuMoiDong) ?? {};
  const m = obj(o.mau);
  const lab = obj(m?.lab) ?? {};
  const ba = (x: unknown, md: number[], lo: number, hi: number, n: number) => (Array.isArray(x) && x.length === n ? x.map((y, i) => so(y, md[i], lo, hi)) : md);
  const am = obj(o.am);
  const ct = obj(o.cauTruc);
  const lg = obj(m?.lookGanNhat);
  const ten = chuNgan(o.ten, 60, 'Phong cách');
  return {
    schema: SCHEMA_PHONG_CACH,
    id: typeof o.id === 'string' && /^[a-z0-9-]{1,64}$/.test(o.id) ? o.id : taoId(ten),
    ten,
    taoLuc: typeof o.taoLuc === 'string' && !Number.isNaN(Date.parse(o.taoLuc)) ? o.taoLuc : new Date().toISOString(),
    suaLuc: typeof o.suaLuc === 'string' && !Number.isNaN(Date.parse(o.suaLuc)) ? o.suaLuc : new Date().toISOString(),
    nguon: { loai: motTrong(ng.loai, ['video', 'anh', 'chu', 'link'] as const, 'chu'), ten: chuNgan(ng.ten, 80, ''), thoiLuong: soN(ng.thoiLuong, 0, 86400), tiLe: soN(ng.tiLe, 0.1, 10) },
    nhip: nh ? {
      soCanh: Math.round(so(nh.soCanh, 0, 0, 100000)),
      giayMoiCanh: { tb: so(gmc.tb, 3, 0.1, 600), trungVi: so(gmc.trungVi, 3, 0.1, 600), p10: so(gmc.p10, 1, 0.1, 600), p90: so(gmc.p90, 6, 0.1, 600) },
      catMoiPhut: so(nh.catMoiPhut, 0, 0, 600), phanBo: ba(nh.phanBo, [0, 0, 0, 0, 0], 0, 1, 5) as NhipPC['phanBo'], catMoiPhutHook: so(nh.catMoiPhutHook, 0, 0, 600),
      giayMoiDoiHinh: soN(nh.giayMoiDoiHinh, 0.1, 600),
    } : null,
    chuyenCanh: cc ? {
      tiLe: Object.fromEntries(KIEU_CHUYEN.map((k) => [k, so(tl[k], 0, 0, 1)])) as Record<KieuChuyenPC, number>,
      chuDao: motTrong(cc.chuDao, KIEU_CHUYEN, 'cat'), daiTB: so(cc.daiTB, 0, 0, 3),
    } : null,
    phuDe: pd && pd.co === true ? {
      co: true, tiLeKhung: so(pd.tiLeKhung, 0, 0, 1), viTriY: so(pd.viTriY, 0.8, 0, 1), viTri: motTrong(pd.viTri, ['tren', 'giua', 'duoi'] as const, 'duoi'),
      coTuongDoi: so(pd.coTuongDoi, 0.05, 0.005, 0.4), tuMoiDong: { tb: so(tmd.tb, 4, 0, 30), toiDa: Math.round(so(tmd.toiDa, 8, 0, 30)) },
      soDong: Math.round(so(pd.soDong, 1, 1, 4)), inHoa: so(pd.inHoa, 0, 0, 1), nen: pd.nen === true, vien: typeof pd.vien === 'boolean' ? pd.vien : null,
      mauChu: laHex(pd.mauChu) ? pd.mauChu.toLowerCase() : '#ffffff', mauNen: laHex(pd.mauNen) ? pd.mauNen.toLowerCase() : null, giayMoiCum: so(pd.giayMoiCum, 2, 0.05, 60),
    } : null,
    mau: m ? {
      lab: { tb: ba(lab.tb, [50, 0, 0], -128, 128, 3) as [number, number, number], lech: ba(lab.lech, [20, 8, 8], 0.01, 128, 3) as [number, number, number], phanVi: ba(lab.phanVi, [15, 35, 50, 65, 85], 0, 100, 5) },
      sang: so(m.sang, 50, 0, 100), tuongPhan: so(m.tuongPhan, 18, 0, 100), baoHoa: so(m.baoHoa, 15, 0, 150), nhietDo: so(m.nhietDo, 0, -128, 128),
      tiLeToi: so(m.tiLeToi, 0, 0, 1), khungDen: motTrong(m.khungDen, ['', '2.39', '2', '1.85'] as const, ''), doHoaToi: m.doHoaToi === true,
      lookGanNhat: lg && typeof lg.ma === 'string' && lg.ma in PRESET_LOOK ? { ma: lg.ma, khoangCach: so(lg.khoangCach, 0, 0, 100) } : null,
    } : null,
    am: am ? {
      coNhac: am.coNhac === true, tiLeNhac: so(am.tiLeNhac, 0, 0, 1), nhacSoGiongDb: soN(am.nhacSoGiongDb, -80, 20),
      bpm: soN(am.bpm, 30, 300), sfxODoiCanh: so(am.sfxODoiCanh, 0, 0, 1),
    } : null,
    cauTruc: ct ? {
      hookGiay: so(ct.hookGiay, 3, 0, 60), chuLonDau: ct.chuLonDau === true, keuGoiCuoi: ct.keuGoiCuoi === true, ketGiay: so(ct.ketGiay, 0, 0, 120), tocDoNoi: soN(ct.tocDoNoi, 0, 10),
    } : null,
    // Ghi chú chỉ nhận câu CỐ ĐỊNH của máy (tránh nội dung mẫu lọt vào qua đường sửa tay).
    ghiChu: Array.isArray(o.ghiChu) ? o.ghiChu.filter((x): x is string => typeof x === 'string' && GHI_CHU_HOP_LE.some((g) => x.startsWith(g))).slice(0, 8) : [],
  };
}
const GHI_CHU_HOP_LE = ['Không thấy phụ đề', 'Mẫu là đồ hoạ', 'Mẫu không có tiếng', 'Học từ mô tả', 'Học từ ảnh', 'Không có Apple Vision', 'Bỏ qua', 'Ảnh khác tỉ lệ'];

export interface GoiPhongCach { dinhDang: typeof DINH_DANG_PHONG_CACH; phienBan: typeof SCHEMA_PHONG_CACH; ds: PhongCach[] }
export const taoGoiPhongCach = (ds: PhongCach[]): GoiPhongCach => ({ dinhDang: DINH_DANG_PHONG_CACH, phienBan: SCHEMA_PHONG_CACH, ds: ds.slice(0, TRAN_PRESET) });
export function docGoiPhongCach(tho: string): { ok: true; ds: PhongCach[] } | { ok: false; loi: string } {
  let v: unknown;
  try { v = JSON.parse(tho); } catch { return { ok: false, loi: 'Không phải JSON hợp lệ.' }; }
  const o = obj(v);
  if (!o || o.dinhDang !== DINH_DANG_PHONG_CACH) return { ok: false, loi: `Không phải tệp ${DINH_DANG_PHONG_CACH}.` };
  if (typeof o.phienBan !== 'number' || o.phienBan > SCHEMA_PHONG_CACH) return { ok: false, loi: `Phiên bản ${String(o.phienBan)} mới hơn app (${SCHEMA_PHONG_CACH}) — cập nhật app.` };
  const ds = (Array.isArray(o.ds) ? o.ds : []).map(chuanHoaPhongCach).filter((x): x is PhongCach => !!x);
  return { ok: true, ds: ds.slice(0, TRAN_PRESET) };
}

/** Tìm preset theo id hoặc tên (không phân biệt hoa thường). */
export const timPhongCach = (ds: PhongCach[], khoa: string): PhongCach | undefined => {
  const k = khoa.trim().toLowerCase();
  return ds.find((x) => x.id === khoa) ?? ds.find((x) => x.ten.toLowerCase() === k);
};

// ── Mô tả ngắn cho AI / người dùng ─────────────────────────────────────────────

const s1 = (x: number): string => x.toFixed(1).replace('.', ',');
const TEN_CHUYEN: Record<KieuChuyenPC, string> = { cat: 'cắt cứng', mo: 'mờ chồng', den: 'qua đen', flash: 'chớp trắng', nhanh: 'whip/zoom nhanh' };
export function moTaPhongCach(pc: PhongCach): string {
  const L: string[] = [`"${pc.ten}" (${pc.nguon.loai}${pc.nguon.thoiLuong ? `, ${Math.round(pc.nguon.thoiLuong)} s` : ''}${pc.nguon.tiLe ? `, ${pc.nguon.tiLe < 0.8 ? 'dọc' : pc.nguon.tiLe > 1.2 ? 'ngang' : 'vuông'}` : ''}).`];
  if (pc.nhip) L.push(`Nhịp: ${s1(pc.nhip.giayMoiCanh.trungVi)} s/cảnh (trung vị; 10–90 %: ${s1(pc.nhip.giayMoiCanh.p10)}–${s1(pc.nhip.giayMoiCanh.p90)} s), ${s1(pc.nhip.catMoiPhut)} cắt/phút, 5 s đầu ${s1(pc.nhip.catMoiPhutHook)} cắt/phút${pc.nhip.giayMoiDoiHinh ? `; đổi hình (đồ hoạ / cục bộ) mỗi ~${s1(pc.nhip.giayMoiDoiHinh)} s` : ''}.`);
  if (pc.chuyenCanh) L.push(`Chuyển cảnh: chủ đạo ${TEN_CHUYEN[pc.chuyenCanh.chuDao]} (${Math.round(pc.chuyenCanh.tiLe[pc.chuyenCanh.chuDao] * 100)} %).`);
  if (pc.phuDe) {
    const p = pc.phuDe;
    L.push(`Phụ đề: ${p.viTri === 'tren' ? 'trên' : p.viTri === 'giua' ? 'giữa' : 'dưới'} (tâm y ${s1(p.viTriY * 100)} %), cao chữ ${s1(p.coTuongDoi * 100)} % cạnh ngắn, ${s1(p.tuMoiDong.tb)} từ/dòng (tối đa ${p.tuMoiDong.toiDa}), ${p.inHoa > 0.8 ? 'IN HOA' : p.inHoa > 0.3 ? 'hoa lẫn thường' : 'chữ thường'}, màu ${p.mauChu}${p.nen ? `, có nền ${p.mauNen ?? ''}` : ''}${p.vien ? ', viền tối' : ''}, đổi chữ mỗi ~${s1(p.giayMoiCum)} s.`);
  } else L.push('Phụ đề: không có / không đo được.');
  if (pc.mau) {
    const m = pc.mau;
    L.push(`Màu: L* ${s1(m.sang)}, tương phản ${s1(m.tuongPhan)}, bão hoà ${s1(m.baoHoa)}, ${m.nhietDo > 3 ? 'ấm' : m.nhietDo < -3 ? 'lạnh' : 'trung tính'} (b* ${s1(m.nhietDo)})${m.khungDen ? `, khung đen ${m.khungDen}` : ''}${m.doHoaToi ? ', đồ hoạ nền tối' : ''}; look gần nhất: ${m.lookGanNhat ? `${m.lookGanNhat.ma} (cách ${s1(m.lookGanNhat.khoangCach)}${m.lookGanNhat.khoangCach > 2 ? ' — xa, chỉ tham khảo' : ''})` : '—'}.`);
  }
  if (pc.am) L.push(`Âm: ${pc.am.coNhac ? `có nhạc${pc.am.bpm ? ` ~${pc.am.bpm} BPM` : ''}` : 'không nhạc'}${pc.am.nhacSoGiongDb !== null ? `, nền dưới giọng ${s1(pc.am.nhacSoGiongDb)} dB` : ''}, SFX ở ${Math.round(pc.am.sfxODoiCanh * 100)} % chỗ đổi cảnh.`);
  if (pc.cauTruc) L.push(`Cấu trúc: hook ${s1(pc.cauTruc.hookGiay)} s${pc.cauTruc.chuLonDau ? ' (chữ lớn giây đầu)' : ''}, ${pc.cauTruc.keuGoiCuoi ? `có kêu gọi cuối${pc.cauTruc.ketGiay ? ` (${s1(pc.cauTruc.ketGiay)} s)` : ''}` : 'không thấy kêu gọi cuối'}${pc.cauTruc.tocDoNoi ? `, nói ${s1(pc.cauTruc.tocDoNoi)} từ/s` : ''}.`);
  if (pc.ghiChu.length) L.push(`Ghi chú: ${pc.ghiChu.join(' ')}`);
  return L.join('\n');
}

// ── Áp preset ⇒ lệnh ──────────────────────────────────────────────────────────

export type PhanApPC = 'mau' | 'phuDe' | 'chuyenCanh' | 'nhip' | 'am';
export const PHAN_AP: readonly PhanApPC[] = ['mau', 'phuDe', 'chuyenCanh', 'nhip', 'am'];

/** Kiểu phụ đề đốt của dự án theo preset (cỡ đổi từ tỉ lệ cạnh ngắn ⇒ px ở cạnh ngắn 1080). */
export function kieuPhuDeTuPC(p: PhuDePC, khungDoc: boolean): Partial<DuAn['phuDe']> {
  // Hộp OCR ≈ chiều cao chữ hoa (~0,72 em) khi IN HOA, ~0,9 em khi có chữ thường có chân.
  const em = p.coTuongDoi / (p.inHoa > 0.8 ? 0.72 : 0.9);
  // Mẫu 1–2 từ/dòng có chữ to được vì mỗi lúc chỉ hiện một cụm; phụ đề của app là CẢ CÂU ⇒ giữ cỡ đó thì 3–4 dòng chữ
  // khổng lồ che nửa khung (đo thật 16/12). Trần 72 cho phụ đề câu; muốn chữ to từng cụm thì dùng phu_de_dong (goiY).
  // Khung DỌC: cạnh ngắn là chiều NGANG (1080) ⇒ cỡ 105 chỉ ~14 ký tự/dòng, một câu thành 5–6 dòng che giữa khung (đo
  // thật 16/12, preset "chữ vàng to" lên video TikTok). Phụ đề câu trên khung dọc cũng trần 72 (~24 ký tự/dòng).
  const tran = p.tuMoiDong.tb < 3 || khungDoc ? 72 : 140;
  return {
    co: Math.round(kep(em * 1080, 24, tran)),
    mau: p.mauChu,
    kieu: p.nen ? 'nen' : p.vien === false ? 'bong' : 'vien',
    viTri: p.viTri === 'tren' ? 'tren' : 'duoi',
    ...(khungDoc ? { vungAnToan: true } : {}),
  };
}

/** Tham số gợi ý cho công cụ `phu_de_dong` (phụ đề động từng từ) — không tự chạy (nó thay cụm phụ đề cũ). */
export function goiYPhuDeDong(p: PhuDePC): Record<string, unknown> | null {
  if (p.tuMoiDong.tb > 3.5 && p.giayMoiCum > 1) return null;
  return {
    kieu: p.giayMoiCum <= 0.7 || p.tuMoiDong.tb <= 1.6 ? 'nay-tu' : 'karaoke', inHoa: p.inHoa > 0.8, nen: p.nen,
    y: tron(p.viTriY, 2), toiDa: Math.max(1, Math.min(5, Math.round(p.tuMoiDong.toiDa))),
  };
}

const KIEU_CHUYEN_DU_AN: Record<KieuChuyenPC, string | null> = { cat: null, mo: 'mo', den: 'den', flash: 'flash', nhanh: 'zoom' };

/**
 * Điểm tách (giây dựng) để bản dựng có nhịp gần preset: chỉ ở KHE GIỮA HAI CÂU (không bao giờ giữa một từ), cách nhau
 * ≥ max(1,2 s, min(giây/cảnh, giây/đổi hình) × 0,8), tối đa 40 điểm; clip đang ngắn sẵn (≤ 1,5× trung vị) thì không tách nữa.
 */
export function diemCatNhip(d: DuAn, cauVi: CauTg[], pc: PhongCach): number[] {
  const muc = giayNhipAp(pc);
  if (muc === null || !cauVi.length) return [];
  const dau = batDauClip(d.chuoi);
  const clip = d.chuoi.map((c, i) => ({ a: dau[i], b: dau[i] + daiDung(c) }));
  const cau = [...cauVi].sort((x, y) => x.batDau - y.batDau);
  const ung: number[] = [];
  for (let i = 1; i < cau.length; i += 1) {
    const khe = cau[i].batDau - cau[i - 1].ketThuc;
    if (khe >= 0.04) ung.push(tron(cau[i - 1].ketThuc + khe / 2, 3));
  }
  const ra: number[] = [];
  for (const k of clip) {
    if (k.b - k.a <= muc * 1.5) continue;
    let truoc = k.a;
    for (const t of ung) {
      if (t <= k.a + 0.3 || t >= k.b - 0.3) continue;
      if (t - truoc >= muc * 0.8 && k.b - t >= Math.min(muc * 0.5, 1)) { ra.push(t); truoc = t; }
    }
  }
  return ra.slice(0, 40);
}

/**
 * Mẫu MỘT cảnh liền (không cắt) và không đổi hình cục bộ ⇒ không có nhịp nào để học: "5,1 s/cảnh" của một clip 5 s chỉ
 * là độ dài clip. Trước đây vẫn tách bản dựng mỗi ~5 s (đo thật 16/12 với link mp4 5 s một cảnh). Preset từ mô tả
 * (soCanh 0) không thuộc trường hợp này.
 */
export const nhipKhongSuyDuoc = (pc: PhongCach): boolean => !!pc.nhip && pc.nhip.soCanh === 1 && !doiHinhTinDuoc(pc);

/**
 * Nhịp "đổi hình" (đỉnh thay đổi cục bộ) chỉ là nhịp cảm nhận với video ĐỒ HOẠ (nền tối đứng yên, hình hiện ra liên tục)
 * hoặc preset từ mô tả. Cảnh quay thật cầm tay: người đi lại / máy rung cũng tạo đỉnh ⇒ "đổi hình ~1,2 s" trong khi
 * nhịp cắt thật là 5,5 s/cảnh — dùng min(hai số) như trước làm bản dựng bị tách mỗi 1,2 s (đo thật 16/12, link YouTube
 * 19 s quay tay ⇒ 25 chỗ tách trên video 131 s).
 */
const doiHinhTinDuoc = (pc: PhongCach): boolean => !!pc.nhip && pc.nhip.giayMoiDoiHinh !== null && (!!pc.mau?.doHoaToi || pc.nguon.loai === 'chu');

/** Giây / đoạn mục tiêu khi áp nhịp (≥ 1,2 s); null = preset không có nhịp dùng được. */
export function giayNhipAp(pc: PhongCach): number | null {
  if (!pc.nhip || nhipKhongSuyDuoc(pc)) return null;
  const tin = doiHinhTinDuoc(pc);
  // Mẫu một cảnh liền: "giây/cảnh" = độ dài mẫu (cận dưới, không phải nhịp) ⇒ chỉ tin nhịp đổi hình.
  const g = pc.nhip.soCanh === 1 ? pc.nhip.giayMoiDoiHinh! : Math.min(pc.nhip.giayMoiCanh.trungVi, tin ? pc.nhip.giayMoiDoiHinh! : Infinity);
  return Math.max(1.2, g);
}

/** Sau khi tách: clip mới (bắt đầu đúng một điểm tách) xen kẽ zoom chậm vào — đổi khung mỗi nhịp, không xoá gì. Clip đã có chuyển động riêng giữ nguyên. */
export function lenhZoomXenKe(d: DuAn, tuGiay: number[]): Lenh[] {
  if (!tuGiay.length) return [];
  const dau = batDauClip(d.chuoi);
  const moi = d.chuoi.filter((_, i) => tuGiay.some((t) => Math.abs(dau[i] - t) < 0.02));
  return moi.filter((c, k) => k % 2 === 0 && !c.chuyenDong).map((c): Lenh => ({ loai: 'suaClip', id: c.id, chuyenDong: 'zoom-vao' }));
}

/**
 * Preset từ MÔ TẢ CHỮ: số Lab chỉ là mức gợi ý ("ấm" ⇒ b* +12, không nói độ sáng ⇒ L* 52) ⇒ KHÔNG khớp tuyệt đối theo
 * thống kê (đo thật 16/12: "vlog màu ấm" lên video trời biển ⇒ độ lệch a/b gợi ý chia độ lệch thật ⇒ bão hoà ×2, trời
 * XANH HƠN thay vì ấm hơn). Thay vào đó đổi TƯƠNG ĐỐI đúng điều mô tả nói: bão hoà nhân quanh trung bình của bản dựng
 * (tươi ×1,4 · nhạt ×0,6 · đen trắng ×0,1), nhiệt độ cộng b* (+ ấm / − lạnh), sáng/tối dịch L* nhẹ, tương phản kéo giãn L*
 * quanh trung bình. Điều mô tả không nói ⇒ giữ nguyên.
 */
export function khopTuMoTa(m: MauPC, dich: ThongKeLab): KhopLab {
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  const kS = kep(m.baoHoa / 16, 0.1, 1.4);
  const kL = kep(m.tuongPhan / 18, 0.8, 1.3);
  const dichL = m.sang === 52 ? 0 : (m.sang - 52) * 0.5;
  return {
    kL: r3(kL), cL: r3(dich.tb[0] * (1 - kL) + dichL),
    ka: r3(kS), ca: r3(dich.tb[1] * (1 - kS) + m.nhietDo * 0.2),
    kb: r3(kS), cb: r3(dich.tb[2] * (1 - kS) + m.nhietDo),
  };
}

export interface NguCanhApPC {
  /** Thống kê Lab của bản dựng (đo trên khung màu thật, trước look); null = bỏ phần màu. */
  thongKeDich: ThongKeLab | null;
  khungDoc: boolean;
  phan: readonly PhanApPC[];
  /** Độ mạnh lớp khớp màu 0..1 (mặc định 0,6 — giữ bản chất cảnh quay của người dùng). */
  manhMau?: number;
  /** "khop" (mặc định: lớp khớp Lab) | "look" (look sẵn có gần nhất) | "ca-hai". */
  cachMau?: 'khop' | 'look' | 'ca-hai';
}

/**
 * Preset ⇒ lệnh của lớp lệnh (thuần). KHÔNG đụng nội dung: không xoá clip, không thêm/sửa chữ của người dùng; chỉ đổi
 * thông số phong cách (lớp màu riêng id `phong-cach-mau`, kiểu phụ đề, chuyển cảnh khi dự án CHƯA có chuyển cảnh nào,
 * khung đen, ducking). Phần nhịp (tách clip) cần câu nói ⇒ renderer chạy riêng bằng `diemCatNhip` + `lenhZoomXenKe`.
 */
export function lenhApPhongCach(d: DuAn, pc: PhongCach, o: NguCanhApPC): { lenh: Lenh[]; daLam: string[]; boQua: string[]; goiY: string[] } {
  const lenh: Lenh[] = [];
  const daLam: string[] = [];
  const boQua: string[] = [];
  const goiY: string[] = [];
  const co = (p: PhanApPC) => o.phan.includes(p);
  // Lý do bỏ qua theo NGUỒN: preset từ mô tả chữ / ảnh thiếu phần nào là vì nguồn không nói tới, không phải "mẫu không có".
  const thieu = (phan: string, video: string): string => (pc.nguon.loai === 'chu' ? `${phan}: mô tả không nói tới ${phan}` : pc.nguon.loai === 'anh' && (phan === 'âm' || phan === 'chuyển cảnh') ? `${phan}: học từ ảnh — không có số đo ${phan}` : `${phan}: ${video}`);
  if (co('mau')) {
    if (!pc.mau) boQua.push(thieu('màu', 'preset không có số đo màu'));
    else {
      const cach = o.cachMau ?? 'khop';
      if ((cach === 'khop' || cach === 'ca-hai') && o.thongKeDich) {
        const ref: ThongKeLab = { ...pc.mau.lab, so: 1 };
        const x = pc.nguon.loai === 'chu' ? { khop: khopTuMoTa(pc.mau, o.thongKeDich) } : tinhKhopMau(ref, o.thongKeDich, 'thong-ke');
        // Đồ hoạ nền tối (ở MẪU hoặc ở BẢN DỰNG): chỉ khớp sắc (a/b), giữ nguyên độ sáng. Bản dựng nền gần đen (L* TB
        // < 20) mà kéo theo mẫu sáng hơn ⇒ nền đen thành xám bệt (đo thật 16/12: video đồ hoạ L* 7 + mẫu "sáng" ⇒ cL 55;
        // + mẫu 3 ảnh L* 27 ⇒ kL 1,6 / cL 15, nền đen thành xám đá).
        const dichToi = o.thongKeDich.tb[0] < 20 && pc.mau.sang > o.thongKeDich.tb[0] + 10;
        const giuSang = pc.mau.doHoaToi || dichToi;
        const khop = giuSang && x.khop ? { ...x.khop, kL: 1, cL: 0 } : x.khop;
        const lop = { id: ID_LOP_PHONG_CACH, ten: 'Phong cách · màu', manh: tron(kep(o.manhMau ?? 0.6, 0, 1)), khop };
        const coSan = (d.mauLop ?? []).some((l) => l.id === ID_LOP_PHONG_CACH);
        lenh.push(coSan
          ? { loai: 'lopMau', hanhDong: 'sua', id: ID_LOP_PHONG_CACH, thayDoi: { khop, manh: lop.manh } }
          : { loai: 'lopMau', hanhDong: 'them', lop });
        const cachKhop = pc.nguon.loai === 'chu' ? 'đổi tương đối theo mô tả' : 'khớp Lab';
        daLam.push(`màu: lớp "Phong cách · màu" (${cachKhop}${giuSang ? ` — ${dichToi ? 'bản dựng là đồ hoạ nền tối' : 'mẫu là đồ hoạ nền tối'}, giữ độ sáng` : ''}, mạnh ${lop.manh})`);
      } else if (cach === 'khop') boQua.push('màu: chưa đo được màu bản dựng');
      if ((cach === 'look' || cach === 'ca-hai') && pc.mau.lookGanNhat) {
        lenh.push({ loai: 'apLook', preset: pc.mau.lookGanNhat.ma, cuongDo: 0.6 });
        daLam.push(`look: ${pc.mau.lookGanNhat.ma} (60 %)`);
      }
      if (pc.mau.khungDen && cach !== 'look' && !(d.look?.khungDen)) {
        lenh.push({ loai: 'datLook', thayDoi: { khungDen: pc.mau.khungDen } });
        daLam.push(`khung đen ${pc.mau.khungDen}`);
      }
    }
  }
  if (co('phuDe')) {
    if (!pc.phuDe) boQua.push(thieu('phụ đề', 'mẫu không có phụ đề cháy vào hình'));
    else {
      const k = kieuPhuDeTuPC(pc.phuDe, o.khungDoc);
      lenh.push({ loai: 'datPhuDe', thayDoi: k });
      daLam.push(`kiểu phụ đề: ${k.viTri}, cỡ ${k.co}, ${k.mau}, ${k.kieu}${d.phuDe.bat ? '' : ' (phụ đề đốt đang TẮT — chỉ đổi kiểu, không tự bật)'}`);
      if (pc.phuDe.viTri === 'giua') goiY.push('Mẫu đặt phụ đề GIỮA khung — phụ đề đốt chỉ có trên/dưới; muốn giữa dùng phu_de_dong với y.');
      const pdd = goiYPhuDeDong(pc.phuDe);
      if (pdd) goiY.push(`Phụ đề kiểu mẫu (từng cụm ngắn): phu_de_dong ${JSON.stringify(pdd)} — thay cụm phụ đề động cũ nên hỏi người dùng trước.`);
    }
  }
  if (co('chuyenCanh')) {
    if (!pc.chuyenCanh) boQua.push(thieu('chuyển cảnh', 'mẫu không đo được'));
    else if (d.chuoi.length < 2) boQua.push('chuyển cảnh: dự án chỉ có 1 clip');
    else if (d.chuoi.some((c, i) => i > 0 && c.chuyen)) boQua.push('chuyển cảnh: dự án đã có chuyển cảnh của người dùng — giữ nguyên');
    else {
      const kieu = KIEU_CHUYEN_DU_AN[pc.chuyenCanh.chuDao];
      if (!kieu) daLam.push('chuyển cảnh: cắt cứng như mẫu (giữ nguyên)');
      else {
        const dai = tron(kep(pc.chuyenCanh.daiTB || 0.4, 0.2, 1.2));
        lenh.push({ loai: 'chuyenCanhTatCa', kieu, dai });
        daLam.push(`chuyển cảnh: ${kieu} ${dai} s mọi chỗ nối`);
      }
    }
  }
  if (co('am')) {
    if (!pc.am) boQua.push(thieu('âm', 'mẫu không có tiếng'));
    else {
      const coNhac = d.amPhu.some((a) => a.kieu === 'nhac');
      if (coNhac && pc.am.nhacSoGiongDb !== null) {
        if (!d.amThanh.giamNhacKhiNoi) { lenh.push({ loai: 'datAmThanh', giamNhacKhiNoi: true }); daLam.push('nhạc tự lùi khi có giọng (mẫu có nền dưới giọng)'); }
        // Cần gạt kênh nhạc ≈ mức nền dưới giọng của mẫu (giả định nhạc kho và giọng cùng độ to −14 LUFS) — chỉ khi người dùng chưa chỉnh tay.
        const can = d.amThanh.mixer?.kenh?.nhac?.amLuong ?? 0;
        if (Math.abs(can) < 0.01) {
          const db = Math.round(kep(pc.am.nhacSoGiongDb + 6, -30, 0));
          lenh.push({ loai: 'datKenhAm', kenh: 'nhac', thayDoi: { amLuong: db } });
          daLam.push(`cần gạt kênh nhạc ${db} dB`);
        }
      }
      if (pc.am.coNhac && !coNhac) goiY.push(`Mẫu có nhạc${pc.am.bpm ? ` ~${pc.am.bpm} BPM` : ''} — chon_nhac để chọn bài trong kho (nhạc của mẫu KHÔNG được chép).`);
      if (pc.am.sfxODoiCanh >= 0.3) goiY.push('Mẫu có tiếng bật (whoosh/pop) ở nhiều chỗ đổi cảnh — sfx_tu_dong để thêm SFX từ kho.');
    }
  }
  if (pc.cauTruc) {
    if (pc.cauTruc.chuLonDau) goiY.push(`Mẫu mở bằng CHỮ LỚN ~${s1(pc.cauTruc.hookGiay)} s — hook_ab / themChu với câu hook của chính video này.`);
    if (pc.cauTruc.keuGoiCuoi) goiY.push('Mẫu kết bằng lời kêu gọi (follow / đăng ký) — thêm outro của bạn (ap_brand) nếu muốn.');
  }
  return { lenh, daLam, boQua, goiY };
}

/** Tổng độ dài dựng — tiện cho renderer. */
export const tongDai = (d: DuAn): number => tongDaiChuoi(d.chuoi);
