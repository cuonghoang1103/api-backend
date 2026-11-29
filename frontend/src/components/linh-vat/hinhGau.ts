/**
 * Gấu CT — linh vật của CT Language (29/11/2026). Tệp này là NGUỒN SỰ THẬT về hình và số đo:
 * màu, toạ độ từng lớp, bảng biểu cảm → mắt/mày/miệng, bảng dáng → góc tay chân.
 *
 * Mọi toạ độ nằm trong khung vẽ `0 0 400 420` (gốc trên-trái, y hướng xuống). iOS dựng lại native theo đúng
 * các bảng ở đây (đặc tả: DAC-TA-GAU.md) — đổi số ở đây thì phải đổi ở app.
 *
 * Phong cách: 2D phẳng, KHÔNG viền, khối tròn, mỗi khối = một màu đặc + đúng MỘT lớp bóng phẳng sẫm hơn.
 * Nhận dạng bắt buộc: lông mật ong · bụng + mõm kem · tai TRÁI (trái màn hình) có vết khía · khăn xanh ngọc
 * + ghim ngôi sao cam.
 */

export const KHUNG_GAU = { rong: 400, cao: 420 } as const;

export const MAU_GAU = {
  long: '#EDAA3B',
  longBong: '#D98F2B',
  kem: '#FCE9BE',
  kemBong: '#F1D49B',
  khan: '#2FA39A',
  khanBong: '#1E827C',
  sao: '#F5892E',
  saoBong: '#D96B1C',
  conNguoi: '#572B28',
  mui: '#7A4428',
  mieng: '#5A2826',
  luoi: '#F0676B',
  ma: '#F59A6A',
  trang: '#FFFFFF',
  mi: '#E19B31',
  may: '#C27E26',
  nuocMat: '#4FB6E3',
  lapLanh: '#FFD84D',
} as const;

export const BIEU_CAM_GAU = ['vui', 'cuoi', 'doi', 'buon', 'ngacNhien', 'buonNgu', 'suyNghi', 'anMung'] as const;
export type BieuCamGau = (typeof BIEU_CAM_GAU)[number];

export const DANG_GAU = ['dung', 'vayChao', 'coVu', 'nhay', 'docSach', 'chiTay'] as const;
export type DangGau = (typeof DANG_GAU)[number];

export const SKIN_GAU = ['khong', 'yukata', 'leHoi', 'hocSinh', 'totNghiep'] as const;
export type SkinGau = (typeof SKIN_GAU)[number];

export const MIENG_GAU = ['mim', 'haRong', 'cuoiTo', 'meu', 'o', 'ngap', 'lech'] as const;
export type MiengGau = (typeof MIENG_GAU)[number];

/** `mo` = mắt tròn mở · `cuoi` = nhắm cong lên (∩) · `nham` = nhắm ngủ (∪). */
export type KieuMat = 'mo' | 'cuoi' | 'nham';

export const TEN_BIEU_CAM: Record<BieuCamGau, string> = {
  vui: 'Vui',
  cuoi: 'Cười',
  doi: 'Dỗi',
  buon: 'Buồn',
  ngacNhien: 'Ngạc nhiên',
  buonNgu: 'Buồn ngủ',
  suyNghi: 'Suy nghĩ',
  anMung: 'Ăn mừng',
};

export const TEN_DANG: Record<DangGau, string> = {
  dung: 'Đứng',
  vayChao: 'Vẫy chào',
  coVu: 'Cổ vũ',
  nhay: 'Nhảy',
  docSach: 'Đọc sách',
  chiTay: 'Chỉ tay',
};

export const TEN_SKIN: Record<SkinGau, string> = {
  khong: 'Mặc định',
  yukata: 'Yukata (Nhật)',
  leHoi: 'Áo đỏ lễ hội (Trung)',
  hocSinh: 'Đồng phục (IELTS)',
  totNghiep: 'Mũ tốt nghiệp',
};

/** Thông số khuôn mặt cho một biểu cảm. Góc tính bằng độ, CHIỀU DƯƠNG = xuôi kim đồng hồ; số ghi cho mắt/mày
 *  TRÁI màn hình, bên phải lấy đối xứng (đổi dấu góc và x) trừ khi có `mayP` riêng. */
export interface MatGau {
  mat: KieuMat;
  /** Phóng cả con mắt (1 = thường). */
  matTyLe: number;
  /** Con ngươi lệch (đơn vị khung vẽ) + phóng. x dương = nhìn sang phải màn hình, CẢ HAI mắt cùng chiều. */
  nguoi: { x: number; y: number; tyLe: number };
  /** Mí trên: hạ xuống bao nhiêu + nghiêng (dương = đầu trong thấp ⇒ cau có; âm = đầu ngoài thấp ⇒ buồn). */
  mi: { y: number; xoay: number };
  may: { y: number; xoay: number };
  mayP?: { y: number; xoay: number };
  mieng: MiengGau;
  ma: boolean;
  /** Nghiêng đầu quanh cổ. */
  dau: number;
  nuocMat?: boolean;
  zzz?: boolean;
  lapLanh?: boolean;
  giayMau?: boolean;
}

export const BANG_BIEU_CAM: Record<BieuCamGau, MatGau> = {
  vui: { mat: 'mo', matTyLe: 1, nguoi: { x: 0, y: 0, tyLe: 1 }, mi: { y: 0, xoay: 0 }, may: { y: 0, xoay: 0 }, mieng: 'haRong', ma: true, dau: 0 },
  cuoi: { mat: 'cuoi', matTyLe: 1, nguoi: { x: 0, y: 0, tyLe: 1 }, mi: { y: 0, xoay: 0 }, may: { y: -4, xoay: -4 }, mieng: 'cuoiTo', ma: true, dau: 0 },
  doi: { mat: 'mo', matTyLe: 0.96, nguoi: { x: 0, y: 2, tyLe: 0.92 }, mi: { y: 15, xoay: 20 }, may: { y: 9, xoay: 24 }, mieng: 'meu', ma: false, dau: 0 },
  buon: { mat: 'mo', matTyLe: 1, nguoi: { x: 0, y: 3, tyLe: 1 }, mi: { y: 11, xoay: -17 }, may: { y: -3, xoay: -22 }, mieng: 'meu', ma: false, dau: 3, nuocMat: true },
  ngacNhien: { mat: 'mo', matTyLe: 1.13, nguoi: { x: 0, y: 0, tyLe: 0.74 }, mi: { y: 0, xoay: 0 }, may: { y: -9, xoay: -5 }, mieng: 'o', ma: false, dau: 0 },
  buonNgu: { mat: 'nham', matTyLe: 1, nguoi: { x: 0, y: 0, tyLe: 1 }, mi: { y: 0, xoay: 0 }, may: { y: 1, xoay: -10 }, mieng: 'ngap', ma: false, dau: 5, zzz: true },
  suyNghi: { mat: 'mo', matTyLe: 1, nguoi: { x: 5, y: -6, tyLe: 0.94 }, mi: { y: 0, xoay: 0 }, may: { y: 2, xoay: 6 }, mayP: { y: -8, xoay: 8 }, mieng: 'lech', ma: false, dau: -4 },
  anMung: { mat: 'mo', matTyLe: 1.04, nguoi: { x: 0, y: 0, tyLe: 1 }, mi: { y: 0, xoay: 0 }, may: { y: -6, xoay: -4 }, mieng: 'cuoiTo', ma: true, dau: 0, lapLanh: true, giayMau: true },
};

/** Thông số thân cho một dáng. Tay vẽ ở tư thế BUÔNG THẲNG XUỐNG rồi xoay quanh vai; chân xoay quanh hông. */
export interface DangGauSo {
  /** Góc tay trái / phải màn hình (độ, dương = xuôi kim đồng hồ). Buông tự nhiên: +14 / −14. */
  tayT: number;
  tayP: number;
  /** Kéo dài tay theo trục dọc của nó (1 = buông). Tay giơ được vẽ dài hơn ~18% để vượt khỏi mép đầu — mẹo hoạt hình. */
  tayDaiT: number;
  tayDaiP: number;
  chanT: number;
  chanP: number;
  /** Đệm bàn tay (lòng bàn tay quay ra) hiện khi tay giơ. */
  demT: boolean;
  demP: boolean;
  /** Ngón trỏ ở tay phải. */
  ngon: boolean;
  ngoi: boolean;
  sach: boolean;
  /** Chuyển động lặp gắn với dáng. */
  lap: 'khong' | 'vay' | 'bom' | 'nhay';
  giayMau: boolean;
  /** Dáng ép hướng nhìn (đọc sách nhìn xuống). */
  nhin?: { x: number; y: number };
  /** Hạ đầu (đơn vị khung vẽ). */
  dauY: number;
}

export const BANG_DANG: Record<DangGau, DangGauSo> = {
  dung: { tayT: 14, tayP: -14, tayDaiT: 1, tayDaiP: 1, chanT: 0, chanP: 0, demT: false, demP: false, ngon: false, ngoi: false, sach: false, lap: 'khong', giayMau: false, dauY: 0 },
  vayChao: { tayT: 14, tayP: -140, tayDaiT: 1, tayDaiP: 1.2, chanT: 0, chanP: 0, demT: false, demP: true, ngon: false, ngoi: false, sach: false, lap: 'vay', giayMau: false, dauY: 0 },
  coVu: { tayT: 138, tayP: -138, tayDaiT: 1.2, tayDaiP: 1.2, chanT: 0, chanP: 0, demT: true, demP: true, ngon: false, ngoi: false, sach: false, lap: 'bom', giayMau: false, dauY: 0 },
  nhay: { tayT: 122, tayP: -122, tayDaiT: 1.15, tayDaiP: 1.15, chanT: 26, chanP: -26, demT: true, demP: true, ngon: false, ngoi: false, sach: false, lap: 'nhay', giayMau: true, dauY: 0 },
  docSach: { tayT: -26, tayP: 26, tayDaiT: 1, tayDaiP: 1, chanT: 0, chanP: 0, demT: false, demP: false, ngon: false, ngoi: true, sach: true, lap: 'khong', giayMau: false, nhin: { x: 0, y: 6 }, dauY: 7 },
  chiTay: { tayT: 30, tayP: -104, tayDaiT: 1, tayDaiP: 1.12, chanT: 0, chanP: 0, demT: false, demP: false, ngon: true, ngoi: false, sach: false, lap: 'khong', giayMau: false, dauY: 0 },
};

/* ─────────────────────────────── Hình học ─────────────────────────────── */

const lam = (n: number) => Math.round(n * 100) / 100;

/** Hình chữ nhật bo góc thành `d` (để mọi lớp đều là path — xuất PDF/SVG cho iOS không phụ thuộc phần tử). */
export function vien(x: number, y: number, w: number, h: number, r: number): string {
  const b = Math.min(r, w / 2, h / 2);
  return (
    `M${lam(x + b)} ${lam(y)}H${lam(x + w - b)}A${b} ${b} 0 0 1 ${lam(x + w)} ${lam(y + b)}V${lam(y + h - b)}` +
    `A${b} ${b} 0 0 1 ${lam(x + w - b)} ${lam(y + h)}H${lam(x + b)}A${b} ${b} 0 0 1 ${lam(x)} ${lam(y + h - b)}` +
    `V${lam(y + b)}A${b} ${b} 0 0 1 ${lam(x + b)} ${lam(y)}Z`
  );
}

export function elip(cx: number, cy: number, rx: number, ry: number = rx): string {
  return `M${lam(cx - rx)} ${lam(cy)}A${rx} ${ry} 0 1 1 ${lam(cx + rx)} ${lam(cy)}A${rx} ${ry} 0 1 1 ${lam(cx - rx)} ${lam(cy)}Z`;
}

/** Ngôi sao 5 cánh bo nhẹ (cánh ngoài R, hõm r). */
export function sao(cx: number, cy: number, R: number, r: number, canh = 5, lech = -90): string {
  const diem: string[] = [];
  for (let i = 0; i < canh * 2; i++) {
    const banKinh = i % 2 === 0 ? R : r;
    const goc = ((lech + (i * 180) / canh) * Math.PI) / 180;
    diem.push(`${lam(cx + banKinh * Math.cos(goc))} ${lam(cy + banKinh * Math.sin(goc))}`);
  }
  return `M${diem.join('L')}Z`;
}

/** Tai tròn có vết khía: hình tròn (c, R) bị khoét bởi hình tròn nhỏ r có tâm nằm TRÊN mép tai ở góc `goc` độ. */
export function taiKhia(cx: number, cy: number, R: number, r: number, goc: number): string {
  const g = (goc * Math.PI) / 180;
  const ux = Math.cos(g);
  const uy = Math.sin(g);
  const a = (2 * R * R - r * r) / (2 * R);
  const h = Math.sqrt(R * R - a * a);
  const bx = cx + a * ux;
  const by = cy + a * uy;
  // Hai giao điểm: đi từ p1 XUÔI kim (cung lớn, tránh vết khía) tới p2, rồi cung nhỏ lõm vào trong về p1.
  const p1 = [bx - h * uy, by + h * ux];
  const p2 = [bx + h * uy, by - h * ux];
  return `M${lam(p1[0])} ${lam(p1[1])}A${R} ${R} 0 1 1 ${lam(p2[0])} ${lam(p2[1])}A${r} ${r} 0 0 0 ${lam(p1[0])} ${lam(p1[1])}Z`;
}

/** Tâm xoay (đơn vị khung vẽ). */
export const TAM = {
  vaiT: [132, 232],
  vaiP: [268, 232],
  hongT: [165, 322],
  hongP: [235, 322],
  co: [200, 214],
  matT: [160, 136],
  matP: [240, 136],
  than: [200, 360],
  dat: [200, 396],
  duoiKhan: [243, 232],
} as const;

/** Đường nét từng lớp ở tư thế NGHỈ (chưa xoay). */
export const HINH = {
  dau: 'M200 52C262 52 296 88 296 136C296 186 258 212 200 212C142 212 104 186 104 136C104 88 138 52 200 52Z',
  taiT: taiKhia(118, 70, 28, 8, 205),
  taiP: elip(282, 70, 28),
  taiTrongT: elip(121, 73, 15),
  taiTrongP: elip(279, 73, 15),
  than: 'M200 196C250 196 282 236 282 296C282 340 250 360 200 360C150 360 118 340 118 296C118 236 150 196 200 196Z',
  bung: elip(200, 286, 54, 56),
  tayT: vien(107, 210, 50, 102, 25),
  tayP: vien(243, 210, 50, 102, 25),
  demT: elip(132, 290, 13, 13),
  demP: elip(268, 290, 13, 13),
  ngonP: vien(260, 290, 16, 38, 8),
  chanT: vien(140, 312, 50, 82, 22),
  chanP: vien(210, 312, 50, 82, 22),
  // Dáng ngồi: hai đùi lộ hai bên + hai bàn chân hướng ra trước.
  duiT: elip(128, 372, 30, 22),
  duiP: elip(272, 372, 30, 22),
  banChanT: elip(168, 380, 24, 21),
  banChanP: elip(232, 380, 24, 21),
  demChanT: elip(168, 382, 13, 11),
  demChanP: elip(232, 382, 13, 11),
  khan:
    'M136 200C152 216 176 224 200 224C224 224 248 216 264 200C270 206 271 216 266 224C250 240 226 248 200 248C174 248 150 240 134 224C129 216 130 206 136 200Z',
  duoiKhan: vien(230, 228, 27, 54, 7),
  ghim: sao(234, 238, 11, 5.2),
  mom: elip(200, 168, 35, 29),
  mui: 'M189 148Q200 142.5 211 148Q213 154.5 204.5 160Q200 162.5 195.5 160Q187 154.5 189 148Z',
  mayT: 'M149 99Q160 91 171 99',
  mayP: 'M229 99Q240 91 251 99',
  matCuoiT: 'M146 141Q160 121 174 141',
  matCuoiP: 'M226 141Q240 121 254 141',
  matNhamT: 'M147 136Q160 146 173 136',
  matNhamP: 'M227 136Q240 146 253 136',
  miNhamT: elip(160, 134, 20, 13),
  miNhamP: elip(240, 134, 20, 13),
  maT: elip(132, 164, 13, 8),
  maP: elip(268, 164, 13, 8),
  nuocMat: 'M146 160C146 160 138 171 138 177A8 8 0 0 0 154 177C154 171 146 160 146 160Z',
  bongDat: elip(200, 398, 112, 13),
} as const;

/** Bảy hình miệng. `net` = nét cong (stroke, đầu tròn); `khoi` = khoang miệng tô đặc, có lưỡi (và răng). */
export const MIENG: Record<MiengGau, { net?: string; khoi?: string; luoi?: string; rang?: boolean; rongNet?: number }> = {
  mim: { net: 'M200 160V168M185 168Q200 183 215 168' },
  haRong: { khoi: 'M182 167Q200 162 218 167Q218 192 200 192Q182 192 182 167Z', luoi: elip(200, 190, 11, 7), rang: true },
  cuoiTo: { khoi: 'M177 165Q200 159 223 165Q224 197 200 197Q176 197 177 165Z', luoi: elip(200, 195, 14, 9), rang: true },
  meu: { net: 'M200 160V167M187 180Q200 167 213 180' },
  o: { khoi: elip(200, 179, 9.5, 12.5), luoi: elip(200, 189, 7, 5) },
  ngap: { khoi: elip(200, 177, 7, 9), luoi: elip(200, 184, 5, 4) },
  lech: { net: 'M200 160V166M192 173Q201 168 211 175' },
};

/** Giấy màu: [x, y, rộng, cao, góc, màu, trễ (s)]. Rơi từ quanh đỉnh đầu. */
export const GIAY_MAU: ReadonlyArray<readonly [number, number, number, number, number, string, number]> = [
  [52, 30, 12, 6, -30, '#F0676B', 0],
  [84, 8, 6, 12, 20, '#2FA39A', 0.5],
  [112, 26, 11, 6, 40, '#FFD84D', 0.2],
  [150, 4, 6, 12, -15, '#5B8DEF', 0.9],
  [186, 18, 11, 6, 10, '#F5892E', 0.35],
  [224, 2, 6, 12, 35, '#F0676B', 1.1],
  [252, 22, 12, 6, -40, '#2FA39A', 0.15],
  [288, 6, 6, 12, 15, '#FFD84D', 0.7],
  [318, 28, 11, 6, -20, '#5B8DEF', 0.45],
  [346, 12, 6, 12, 30, '#F5892E', 1.25],
  [70, 54, 6, 11, 60, '#5B8DEF', 0.8],
  [334, 56, 10, 6, -60, '#F0676B', 0.6],
];
