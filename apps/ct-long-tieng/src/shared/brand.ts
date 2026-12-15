/**
 * BRAND KIT của kênh: font, bảng màu, logo, intro, outro, lower third, kiểu phụ đề — một tệp JSON dễ đọc
 * (`~/Documents/ct-studio-brand/brand.json`, kèm thư mục `logo/`), do main đọc/ghi qua IPC, AI sửa qua MCP.
 *
 * THUẦN: `lenhApBrand` dịch brand thành chuỗi LỆNH có sẵn (themMotion intro/outro/lower-third, themChu/themAnh logo,
 * datPhuDe, suaLop font/màu cho phụ đề động) chạy thử trên dự án ⇒ renderer phát lại cùng chuỗi qua `thucHien` với
 * một khoá lượt ⇒ cả brand là MỘT bước ⌘Z. Lớp do brand tạo mang tiền tố tên `Brand · ` nên áp lại là thay chứ
 * không chồng.
 */
import { tongDaiChuoi } from './chuoi';
import type { DuAn } from './duAn';
import { apDung, type Lenh } from './lenh';
import { KIEU_CHU_DONG, KIEU_PHU_DE, type KieuChuDongPD } from './phuDeDong';
import { MAU_DU_AN, type MaMauDuAn } from './mauDuAn';

export const TIEN_TO_BRAND = 'Brand · ';
export const TEP_BRAND = 'brand.json';

export interface BrandKit {
  phienBan: 1;
  /** Tên kênh hiển thị. */
  ten: string;
  font: { tieuDe: string; noiDung: string };
  mau: { chinh: string; phu: string; nhan: string; chu: string; nen: string };
  /** Logo: ảnh trong thư mục brand (`logo/<tên>.png`) nếu có, không thì logo CHỮ. */
  logo: { bat: boolean; chu: string; tep: string | null; viTri: 'tren-phai' | 'tren-trai' | 'duoi-phai' | 'duoi-trai'; rong: number; doMo: number };
  /** `{tieuDe}` trong chữ = tiêu đề video (tên mục). */
  /** `choDoc` = cả video dọc 9:16 (Reels/TikTok cần móc câu 3 giây đầu nên mặc định KHÔNG chèn intro). */
  intro: { bat: boolean; tieuDe: string; phu: string; dai: number; choDoc: boolean };
  outro: { bat: boolean; loi: string; nut: string; cuoi: string; dai: number };
  lowerThird: { bat: boolean; ten: string; phu: string; batDau: number; dai: number };
  phuDe: { kieu: string; chuDong: KieuChuDongPD };
  /** Mẫu dự án mặc định của kênh (hàng đợi dựng đêm, EX hằng ngày). */
  mauDuAn: MaMauDuAn;
  /** Áp brand tự động khi mở dự án mới. */
  tuApDuAnMoi: boolean;
}

/** Brand mặc định của kênh "Cường Hoàng · cuongthai.com" — màu theo token giao diện app (styles.css), logo chữ. */
export const BRAND_MAC_DINH: BrandKit = {
  phienBan: 1,
  ten: 'Cường Hoàng · cuongthai.com',
  font: { tieuDe: 'Be Vietnam Pro', noiDung: 'Be Vietnam Pro' },
  // --nhan, --viet, --goc, --tren-nhan, --nen-sau
  mau: { chinh: '#4b8ef0', phu: '#4cc48a', nhan: '#dfa647', chu: '#ffffff', nen: '#111113' },
  logo: { bat: true, chu: 'cuongthai.com', tep: null, viTri: 'tren-phai', rong: 0.14, doMo: 0.85 },
  intro: { bat: true, tieuDe: '{tieuDe}', phu: 'Cường Hoàng · cuongthai.com', dai: 2.5, choDoc: false },
  outro: { bat: true, loi: 'Cảm ơn bạn đã xem', nut: 'cuongthai.com', cuoi: 'Hẹn gặp ở video sau', dai: 3 },
  lowerThird: { bat: true, ten: 'Cường Hoàng', phu: 'Lập trình viên · cuongthai.com', batDau: 3, dai: 4 },
  phuDe: { kieu: 'tiktok-vang', chuDong: 'nay-tu' },
  mauDuAn: 'reel-ex',
  tuApDuAnMoi: true,
};

const laMau = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const chu = (v: unknown, md: string, toiDa = 120): string => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, toiDa) : md);
const so = (v: unknown, md: number, a: number, b: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : md);
const bat = (v: unknown, md: boolean): boolean => (typeof v === 'boolean' ? v : md);
const vat = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {});
/** Font: tên họ font chữ-số-cách (như chuanHoaLop) — font kho dùng `hoFont`. */
const font = (v: unknown, md: string): string => (typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9 ]{0,39}$/.test(v.trim()) ? v.trim() : md);
/** Tên tệp logo trong thư mục brand: `logo/<tên>.(png|jpg|jpeg|webp|svg)`, không thoát ra ngoài. */
export const laTepBrand = (v: unknown): v is string => typeof v === 'string' && /^logo\/[A-Za-z0-9._ -]{1,80}\.(png|jpe?g|webp|svg)$/i.test(v) && !v.includes('..');

/** Dữ liệu KHÔNG tin (tệp người dùng sửa tay, AI, renderer) ⇒ brand hợp lệ; trường thiếu/sai lấy theo `cu`. */
export function chuanHoaBrand(v: unknown, cu: BrandKit = BRAND_MAC_DINH): BrandKit {
  const o = vat(v);
  const f = vat(o.font); const m = vat(o.mau); const lg = vat(o.logo); const it = vat(o.intro); const ot = vat(o.outro); const lt = vat(o.lowerThird); const pd = vat(o.phuDe);
  const mau = (x: unknown, md: string) => (laMau(x) ? x.toLowerCase() : md);
  const viTri = ['tren-phai', 'tren-trai', 'duoi-phai', 'duoi-trai'] as const;
  return {
    phienBan: 1,
    ten: chu(o.ten, cu.ten, 80) || cu.ten,
    font: { tieuDe: font(f.tieuDe, cu.font.tieuDe), noiDung: font(f.noiDung, cu.font.noiDung) },
    mau: { chinh: mau(m.chinh, cu.mau.chinh), phu: mau(m.phu, cu.mau.phu), nhan: mau(m.nhan, cu.mau.nhan), chu: mau(m.chu, cu.mau.chu), nen: mau(m.nen, cu.mau.nen) },
    logo: {
      bat: bat(lg.bat, cu.logo.bat), chu: chu(lg.chu, cu.logo.chu, 60),
      tep: lg.tep === null ? null : laTepBrand(lg.tep) ? lg.tep : cu.logo.tep,
      viTri: viTri.includes(lg.viTri as typeof viTri[number]) ? lg.viTri as typeof viTri[number] : cu.logo.viTri,
      rong: so(lg.rong, cu.logo.rong, 0.04, 0.5), doMo: so(lg.doMo, cu.logo.doMo, 0.1, 1),
    },
    intro: { bat: bat(it.bat, cu.intro.bat), tieuDe: chu(it.tieuDe, cu.intro.tieuDe), phu: chu(it.phu, cu.intro.phu), dai: so(it.dai, cu.intro.dai, 1, 10), choDoc: bat(it.choDoc, cu.intro.choDoc) },
    outro: { bat: bat(ot.bat, cu.outro.bat), loi: chu(ot.loi, cu.outro.loi), nut: chu(ot.nut, cu.outro.nut, 60), cuoi: chu(ot.cuoi, cu.outro.cuoi), dai: so(ot.dai, cu.outro.dai, 1, 10) },
    lowerThird: { bat: bat(lt.bat, cu.lowerThird.bat), ten: chu(lt.ten, cu.lowerThird.ten, 60), phu: chu(lt.phu, cu.lowerThird.phu, 80), batDau: so(lt.batDau, cu.lowerThird.batDau, 0, 600), dai: so(lt.dai, cu.lowerThird.dai, 1, 20) },
    phuDe: {
      kieu: typeof pd.kieu === 'string' && pd.kieu in KIEU_PHU_DE ? pd.kieu : cu.phuDe.kieu,
      chuDong: typeof pd.chuDong === 'string' && pd.chuDong in KIEU_CHU_DONG ? pd.chuDong as KieuChuDongPD : cu.phuDe.chuDong,
    },
    mauDuAn: typeof o.mauDuAn === 'string' && o.mauDuAn in MAU_DU_AN ? o.mauDuAn as MaMauDuAn : cu.mauDuAn,
    tuApDuAnMoi: bat(o.tuApDuAnMoi, cu.tuApDuAnMoi),
  };
}

/** Gộp sâu một bản sửa (một phần) vào brand rồi chuẩn hoá — dùng cho `sua_brand` và bảng chỉnh. */
export function suaBrand(b: BrandKit, sua: unknown): BrandKit {
  const s = vat(sua);
  const x: Record<string, unknown> = { ...b };
  for (const [k, v] of Object.entries(s)) {
    const cu = (b as unknown as Record<string, unknown>)[k];
    x[k] = cu && typeof cu === 'object' && v && typeof v === 'object' && !Array.isArray(v) ? { ...cu, ...v } : v;
  }
  return chuanHoaBrand(x, b);
}

export interface TuyChonApBrand {
  /** Tiêu đề video thay cho `{tieuDe}`. */
  tieuDe?: string;
  /** Logo ảnh đã chép vào tài nguyên của mục: tên tệp + tỉ lệ rộng/cao. */
  logoAnh?: { tep: string; tiLe: number } | null;
  /** Bản xuất DỌC thật (khung 9:16, hoặc "Tỉ lệ gốc" với nguồn dọc). Thiếu ⇒ suy từ `xuat.khung === '9:16'`. */
  doc?: boolean;
  /** Tỉ lệ rộng/cao của bản xuất thật — mẫu motion (bảng tên, intro, outro) đo cỡ chữ/tấm lót theo nó. */
  tiLe?: number;
}

const thayTieuDe = (s: string, t: string) => s.replace(/\{tieuDe\}/g, t).trim();

/**
 * Chuỗi lệnh áp brand lên dự án `d` (đã chạy thử, chỉ giữ lệnh thành công). Phát lại đúng thứ tự trên đúng dự án đó
 * cho ra cùng id lớp (apDung tất định) ⇒ các `suaLop` đổi tên/font trỏ đúng lớp vừa chèn.
 */
export function lenhApBrand(d: DuAn, b: BrandKit, thoiLuong = Infinity, tc: TuyChonApBrand = {}): { lenh: Lenh[]; duAn: DuAn; loi: string[] } {
  const lenh: Lenh[] = [];
  const loi: string[] = [];
  let x = d;
  const chay = (l: Lenh): boolean => {
    const r = apDung(x, l, thoiLuong);
    if (r.loi) { loi.push(`${l.loai}: ${r.loi}`); return false; }
    lenh.push(l);
    x = r.duAn;
    return true;
  };
  for (const l of d.lop) if (l.ten.startsWith(TIEN_TO_BRAND)) chay({ loai: 'xoaLop', id: l.id });
  /** Chèn rồi gắn tiền tố tên + font brand cho mọi lớp mới (chữ đậm = font tiêu đề, còn lại = font nội dung). */
  const chen = (l: Lenh, dy = 0) => {
    const truoc = new Set(x.lop.map((y) => y.id));
    if (!chay(l)) return;
    for (const y of x.lop) {
      if (truoc.has(y.id)) continue;
      chay({ loai: 'suaLop', id: y.id, thayDoi: { ten: `${TIEN_TO_BRAND}${y.ten}`.slice(0, 80), ...(y.loai === 'chu' ? { font: y.dam ? b.font.tieuDe : b.font.noiDung } : {}), ...(dy ? { y: y.y + dy } : {}) } });
    }
  };
  const tong = tongDaiChuoi(x.chuoi);
  const tieuDe = (tc.tieuDe ?? '').trim();
  // Khung dọc tính theo bản xuất THẬT: "Tỉ lệ gốc" của clip quay dọc cũng là dọc (trước đây bị coi là ngang).
  const tiLe = typeof tc.tiLe === 'number' && Number.isFinite(tc.tiLe) && tc.tiLe > 0 ? tc.tiLe : undefined;
  const doc = tc.doc ?? (tiLe !== undefined ? tiLe < 0.77 : x.xuat.khung === '9:16');
  const m1 = b.mau.chinh;
  const m2 = b.mau.nen;
  let sau = 0;
  if (b.intro.bat && tong >= b.intro.dai + 2 && (b.intro.choDoc || !doc)) {
    const t0 = thayTieuDe(b.intro.tieuDe, tieuDe) || b.ten;
    chen({ loai: 'themMotion', mau: 'intro', batDau: 0, ketThuc: b.intro.dai, chu: [t0, thayTieuDe(b.intro.phu, tieuDe)].filter(Boolean), mau1: m1, mau2: m2, tiLe });
    sau = b.intro.dai;
  }
  if (b.lowerThird.bat) {
    let a = Math.max(b.lowerThird.batDau, sau + 0.3);
    // Mẫu dự án có sẵn bảng tên / chữ ở cùng dải (vd "Bài giảng" góc dưới) ⇒ hiện bảng tên brand SAU nó, không đè lên.
    const yLt = doc ? 0.27 : 0.82;
    for (let lap = 0; lap < 5; lap += 1) {
      const vuong = x.lop.find((l) => !l.ten.startsWith(TIEN_TO_BRAND) && !l.ten.startsWith('Phụ đề động') && l.loai === 'chu' && Math.abs(l.y - yLt) < 0.12 && l.batDau < a + b.lowerThird.dai && l.ketThuc > a);
      if (!vuong) break;
      a = vuong.ketThuc + 0.3;
    }
    // Khung dọc: phụ đề động nằm ~0,7 chiều cao ⇒ đưa bảng tên lên vùng trên (~0,27: dưới logo góc trên ở 0,15,
    // trên mặt người thường ở giữa khung) cho khỏi chồng chữ.
    if (tong >= a + 1.5) chen({ loai: 'themMotion', mau: 'lower-third', batDau: a, ketThuc: Math.min(tong, a + b.lowerThird.dai), chu: [b.lowerThird.ten, b.lowerThird.phu].filter(Boolean), mau1: m1, mau2: m2, tiLe }, doc ? -0.45 : 0);
  }
  if (b.outro.bat && tong >= b.outro.dai + sau + 2) {
    chen({ loai: 'themMotion', mau: 'outro', batDau: tong - b.outro.dai, ketThuc: tong, chu: [b.outro.loi, b.outro.nut, b.outro.cuoi], mau1: m1, mau2: m2, tiLe });
  }
  if (b.logo.bat && tong > 0.5) {
    const phai = b.logo.viTri.endsWith('phai');
    const tren = b.logo.viTri.startsWith('tren');
    const ketThuc = b.outro.bat && tong >= b.outro.dai + sau + 2 ? tong - b.outro.dai : tong;
    const a = Math.min(sau, Math.max(0, ketThuc - 0.5));
    if (tc.logoAnh && tc.logoAnh.tep) {
      const r = b.logo.rong;
      // Dọc: tránh vùng giao diện TikTok/Reels (trên 12%, dưới 20%, phải 15%).
      const xA = phai ? (doc ? 0.85 - r / 2 - 0.02 : 1 - r / 2 - 0.03) : r / 2 + (doc ? 0.05 : 0.03);
      chen({ loai: 'themAnh', tep: tc.logoAnh.tep, tiLe: tc.logoAnh.tiLe, batDau: a, ketThuc, kieu: { ten: 'Logo', x: xA, y: tren ? (doc ? 0.16 : 0.07) : (doc ? 0.76 : 0.93), rong: r, doMo: b.logo.doMo } });
    } else if (b.logo.chu) {
      chen({
        loai: 'themChu', noiDung: b.logo.chu, batDau: a, ketThuc,
        kieu: { ten: 'Logo chữ', co: 30, dam: true, mau: b.mau.chu, doMo: b.logo.doMo, canh: phai ? 'phai' : 'trai', x: phai ? (doc ? 0.82 : 0.86) : (doc ? 0.08 : 0.14), y: tren ? (doc ? 0.15 : 0.06) : (doc ? 0.77 : 0.94), bong: true },
      });
    }
  }
  // Phụ đề đốt: kiểu brand (không đổi bật/tắt — đó là quyết định của dự án).
  const pd = KIEU_PHU_DE[b.phuDe.kieu]?.phuDe ?? {};
  chay({ loai: 'datPhuDe', thayDoi: { ...pd, font: b.font.noiDung } });
  // Phụ đề động từng từ đã có: font + màu nhấn của brand.
  const mauTu = b.phuDe.chuDong === 'karaoke' ? [b.mau.nhan] : b.phuDe.chuDong === 'nay-tu' ? [b.mau.chu, b.mau.chinh, b.mau.nhan] : [];
  for (const l of x.lop) {
    if (l.loai !== 'chu' || !l.ten.startsWith('Phụ đề động')) continue;
    chay({ loai: 'suaLop', id: l.id, thayDoi: { font: b.font.noiDung, mau: b.mau.chu, chuDong: { kieu: KIEU_CHU_DONG[b.phuDe.chuDong].kieu, mauTu } } });
  }
  return { lenh, duAn: x, loi };
}

/** Tóm tắt ngắn cho AI / thông báo. */
export function moTaBrand(b: BrandKit): string {
  const p: string[] = [];
  if (b.intro.bat) p.push(`intro ${b.intro.dai}s`);
  if (b.lowerThird.bat) p.push('lower third');
  if (b.outro.bat) p.push(`outro ${b.outro.dai}s`);
  if (b.logo.bat) p.push(b.logo.tep ? 'logo ảnh' : `logo chữ "${b.logo.chu}"`);
  p.push(`phụ đề ${KIEU_PHU_DE[b.phuDe.kieu]?.ten ?? b.phuDe.kieu}`);
  return `${b.ten}: ${p.join(', ')}; font ${b.font.tieuDe}; màu ${b.mau.chinh}.`;
}
