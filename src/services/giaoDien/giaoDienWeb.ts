/**
 * Giao diện chung của web do ADMIN đặt (27/10/2026) — lưu một dòng JSON ở `app_settings` (khoá `giao_dien_web`).
 *   · chuDeMacDinh — chủ đề 4 mùa cho người CHƯA tự chọn (mặc định 'macDinh' = web như cũ).
 *   · epTatCa      — true ⇒ áp chủ đề của admin cho MỌI người, đè lựa chọn riêng.
 *   · nenAdmin     — nền trang admin: 'nau' (đen nâu dịu, mặc định) · 'xanh' (kiểu aidev) · 'mua' (theo mùa).
 *   · voKhoa       — giao diện mặc định của từng khoá ngôn ngữ: 'moi' · 'cu' (đường lùi, 22/12/2026). Người học tự chọn thì
 *                    lựa chọn của họ thắng; xem frontend/src/lib/voGiaoDien.ts.
 * Đọc có đệm 60 s; CSDL hỏng ⇒ trả mặc định (không làm hỏng trang).
 */
import { prisma } from '../../config/database.js';
import { logger } from '../../utils/logger.js';

export const CHU_DE_HOP_LE = ['macDinh', 'tuDong', 'xuan', 'ha', 'thu', 'dong'] as const;
export type ChuDeWeb = (typeof CHU_DE_HOP_LE)[number];
export const NEN_ADMIN_HOP_LE = ['nau', 'xanh', 'mua'] as const;
export type NenAdmin = (typeof NEN_ADMIN_HOP_LE)[number];

export const KHOA_CO_VO = ['nhat', 'anh', 'trung'] as const;
export const VO_HOP_LE = ['moi', 'cu'] as const;
export type VoKhoa = Record<(typeof KHOA_CO_VO)[number], (typeof VO_HOP_LE)[number]>;

export interface GiaoDienWeb { chuDeMacDinh: ChuDeWeb; epTatCa: boolean; nenAdmin: NenAdmin; voKhoa: VoKhoa; capNhat: string | null }

const KHOA = 'giao_dien_web';
export const GIAO_DIEN_MAC_DINH: GiaoDienWeb = { chuDeMacDinh: 'macDinh', epTatCa: false, nenAdmin: 'nau', voKhoa: { nhat: 'moi', anh: 'cu', trung: 'moi' }, capNhat: null }; // anh: 'cu' tới khi chủ web duyệt bản mới (khớp MAC_DINH_KHOA ở frontend/src/lib/voGiaoDien.ts)

let dem: { v: GiaoDienWeb; luc: number } | null = null;
const DEM_MS = 60_000;

/** Chuẩn hoá dữ liệu bất kỳ thành GiaoDienWeb hợp lệ (trường lạ/sai ⇒ mặc định). */
export function chuanHoaGiaoDien(raw: unknown, capNhat: string | null = null): GiaoDienWeb {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const cd = CHU_DE_HOP_LE.includes(o.chuDeMacDinh as ChuDeWeb) ? (o.chuDeMacDinh as ChuDeWeb) : GIAO_DIEN_MAC_DINH.chuDeMacDinh;
  const na = NEN_ADMIN_HOP_LE.includes(o.nenAdmin as NenAdmin) ? (o.nenAdmin as NenAdmin) : GIAO_DIEN_MAC_DINH.nenAdmin;
  const vo = (o.voKhoa && typeof o.voKhoa === 'object' ? o.voKhoa : {}) as Record<string, unknown>;
  const voKhoa = Object.fromEntries(KHOA_CO_VO.map((k) => [k, VO_HOP_LE.includes(vo[k] as never) ? vo[k] : GIAO_DIEN_MAC_DINH.voKhoa[k]])) as VoKhoa;
  return { chuDeMacDinh: cd, epTatCa: o.epTatCa === true && cd !== 'macDinh', nenAdmin: na, voKhoa, capNhat };
}

export async function docGiaoDienWeb(): Promise<GiaoDienWeb> {
  if (dem && Date.now() - dem.luc < DEM_MS) return dem.v;
  try {
    const r = await prisma.appSetting.findUnique({ where: { key: KHOA } });
    let raw: unknown = {};
    try { raw = r?.value ? JSON.parse(r.value) : {}; } catch { raw = {}; }
    const v = chuanHoaGiaoDien(raw, r?.updatedAt?.toISOString() ?? null);
    dem = { v, luc: Date.now() };
    return v;
  } catch (err) {
    logger.warn('[giao-dien] không đọc được cài đặt — dùng mặc định', { error: (err as Error).message });
    return dem?.v ?? GIAO_DIEN_MAC_DINH;
  }
}

/** Yêu cầu đổi `voKhoa` của admin: chỉ nhận khoá và giá trị đã biết. null = sai ⇒ tuyến trả 400, không lặng lẽ thành 'moi'. */
export function docVoKhoa(raw: unknown): Partial<VoKhoa> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const ds = Object.entries(raw);
  return ds.length && ds.every(([k, v]) => KHOA_CO_VO.includes(k as never) && VO_HOP_LE.includes(v as never)) ? (Object.fromEntries(ds) as Partial<VoKhoa>) : null;
}

export async function datGiaoDienWeb(moi: Partial<Omit<GiaoDienWeb, 'voKhoa'>> & { voKhoa?: Partial<VoKhoa> }): Promise<GiaoDienWeb> {
  const cu = await docGiaoDienWeb();
  const v = chuanHoaGiaoDien({ ...cu, ...moi, voKhoa: { ...cu.voKhoa, ...moi.voKhoa } });
  const value = JSON.stringify({ chuDeMacDinh: v.chuDeMacDinh, epTatCa: v.epTatCa, nenAdmin: v.nenAdmin, voKhoa: v.voKhoa });
  const r = await prisma.appSetting.upsert({ where: { key: KHOA }, update: { value }, create: { key: KHOA, value } });
  const out = { ...v, capNhat: r.updatedAt.toISOString() };
  dem = { v: out, luc: Date.now() };
  logger.info('[giao-dien] admin đổi giao diện web', out);
  return out;
}

/** Chỉ dùng trong test. */
export function _xoaDemGiaoDien(): void { dem = null; }
