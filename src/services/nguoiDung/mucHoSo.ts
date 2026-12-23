/**
 * Mức hiển thị của một người (23/12/2026): khung ảnh đại diện + tên có hiệu ứng ở bình luận, hồ sơ, bảng xếp hạng.
 *
 * Chỉ trả MỨC, không trả thứ gì về thanh toán: không ngày hết hạn, không nguồn gói. Người thường ⇒ không có trường nào,
 * client vẽ như cũ. `tinh: true` = người đó tự tắt hiệu ứng ở /settings/appearance (preferences.ui.hieuUngTen = false);
 * khung và huy hiệu vẫn còn, chỉ đứng yên.
 *
 * Một danh sách bình luận tốn đúng MỘT câu truy vấn thêm, bất kể bao nhiêu người.
 */
import { prisma } from '../../config/database.js';

export type MucHoSo = 'pro' | 'vinh-vien' | 'giang-vien' | 'quan-tri';
export interface HienMuc { muc?: MucHoSo; tinh?: true }

const LA_QUAN_TRI = /^(role_)?(admin|superadmin|super_admin)$/i;
const LA_GIANG_VIEN = /teacher|lecturer|instructor|giang_?vien/i;

/** Hàm thuần. Vai trò đứng trên gói: chủ web không đeo nhãn "người đã trả tiền". */
export function tinhMuc(o: { vaiTro?: readonly string[] | null; isPro?: boolean | null; proExpiresAt?: Date | null; hieuUng?: boolean | null }, luc = new Date()): HienMuc {
  const r = o.vaiTro ?? [];
  const muc: MucHoSo | undefined = r.some((x) => LA_QUAN_TRI.test(x)) ? 'quan-tri'
    : r.some((x) => LA_GIANG_VIEN.test(x)) ? 'giang-vien'
      : o.isPro && !o.proExpiresAt ? 'vinh-vien'
        : o.isPro && o.proExpiresAt! > luc ? 'pro' : undefined;
  return muc ? { muc, ...(o.hieuUng === false ? { tinh: true as const } : {}) } : {};
}

/** Đọc tuỳ chọn "hiệu ứng khung và tên" từ cột preferences; chưa đặt ⇒ bật. */
export const batHieuUng = (preferences: unknown): boolean =>
  (preferences as { ui?: { hieuUngTen?: unknown } } | null)?.ui?.hieuUngTen !== false;

export async function layMuc(ids: ReadonlyArray<number | null | undefined>): Promise<Map<number, HienMuc>> {
  const ds = [...new Set(ids.filter((x): x is number => typeof x === 'number'))];
  const ra = new Map<number, HienMuc>();
  if (!ds.length) return ra;
  const rows = await prisma.$queryRaw<Array<{ id: number; is_pro: boolean; pro_expires_at: Date | null; hu: string | null; vai: string[] | null }>>`
    SELECT u.id, u.is_pro, u.pro_expires_at, u.preferences #>> '{ui,hieuUngTen}' AS hu,
           array_agg(r.name) FILTER (WHERE r.name IS NOT NULL) AS vai
    FROM users u LEFT JOIN user_roles ur ON ur."userId" = u.id LEFT JOIN roles r ON r.id = ur."roleId"
    WHERE u.id = ANY(${ds}) GROUP BY u.id`;
  for (const u of rows) {
    const m = tinhMuc({ vaiTro: u.vai, isPro: u.is_pro, proExpiresAt: u.pro_expires_at, hieuUng: u.hu !== 'false' });
    if (m.muc) ra.set(u.id, m);
  }
  return ra;
}

/** Gắn mức vào các đối tượng tác giả (sửa tại chỗ). Lỗi truy vấn ⇒ bỏ qua: hiệu ứng không được làm hỏng bình luận. */
export async function ganMuc(tacGia: ReadonlyArray<{ id: number } | null | undefined>): Promise<void> {
  try {
    const m = await layMuc(tacGia.map((t) => t?.id));
    for (const t of tacGia) if (t && m.has(t.id)) Object.assign(t, m.get(t.id));
  } catch { /* hiện như người thường */ }
}
