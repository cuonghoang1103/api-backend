/**
 * Quyền vào trang nhạc — ba mức do chủ máy chọn (AppSetting "music_access_mode"):
 *   - ADMIN_ONLY "Chỉ mình tôi" (mặc định): quản trị + người chủ máy cấp riêng (User.musicAccess). Pro KHÔNG vào.
 *   - PRO        "Gói Pro":  như trên + tài khoản Pro còn hạn.
 *   - EVERYONE   "Mọi người": ai cũng vào, kể cả khách.
 * Trước 22/12/2026 Pro vào được ở mọi mức, kể cả ADMIN_ONLY, và có mức SPECIFIC ("Chỉ định"). SPECIFIC cũ khi đó thực tế
 * gồm Pro + người được cấp, tức đúng bằng PRO bây giờ ⇒ đọc/ghi SPECIFIC đều quy về PRO.
 */

import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { phienConHieuLuc } from './phienDangNhap.js';

export type MusicAccessMode = 'ADMIN_ONLY' | 'PRO' | 'EVERYONE';

const MODE_KEY = 'music_access_mode';
const VALID_MODES: MusicAccessMode[] = ['ADMIN_ONLY', 'PRO', 'EVERYONE'];

function isAdminRoles(roles: string[] | undefined | null): boolean {
  return (roles ?? []).some((r) => /^(role_)?(admin|superadmin)$/i.test(r || ''));
}

const quyMuc = (v: unknown): MusicAccessMode => (v === 'SPECIFIC' ? 'PRO' : v) as MusicAccessMode;

let mucTest: MusicAccessMode | null = null;
/** Chỉ cho test: đặt mức trong tiến trình này, không ghi CSDL — các tệp test chạy song song trên cùng một CSDL. */
export function __datMucChoTest(m: MusicAccessMode | null): void { mucTest = m; }

export async function getMusicAccessMode(): Promise<MusicAccessMode> {
  if (mucTest) return mucTest;
  const row = await prisma.appSetting.findUnique({ where: { key: MODE_KEY } });
  const v = quyMuc(row?.value ?? 'ADMIN_ONLY');
  return VALID_MODES.includes(v) ? v : 'ADMIN_ONLY';
}

export async function setMusicAccessMode(vao: MusicAccessMode | 'SPECIFIC'): Promise<MusicAccessMode> {
  const mode = quyMuc(vao);
  if (!VALID_MODES.includes(mode)) {
    throw new AppError('Chế độ không hợp lệ', 400, 'INVALID_MUSIC_MODE');
  }
  await prisma.appSetting.upsert({
    where: { key: MODE_KEY },
    update: { value: mode },
    create: { key: MODE_KEY, value: mode },
  });
  return mode;
}

export interface NguoiNghe {
  /** null = khách chưa đăng nhập. */
  userId: number | null;
  /** Được dùng trang nhạc theo cài đặt hiện tại của chủ máy. */
  duoc: boolean;
  /** Quản trị (chủ trang nhạc) — thấy thêm khoá tệp, tải từ YouTube, duyệt. */
  laChu: boolean;
}

/**
 * MỘT hàm kiểm quyền cho MỌI API nhạc (MUS-14, 22/12/2026): danh sách, phát, lời, playlist, lịch sử, tìm, nghe chung,
 * nhạc gắn bài viết, robot. Đọc vai trò + Pro + khoá tài khoản từ CSDL ở mỗi lần gọi (không tin vai trò trong JWT) nên
 * hết hạn Pro / đổi mức / khoá tài khoản có hiệu lực ngay ở lần tải kế tiếp.
 */
export async function quyenNhac(userId: number | undefined | null, roleVersion?: number): Promise<NguoiNghe> {
  const mode = await getMusicAccessMode();
  const u = userId
    ? await prisma.user.findUnique({
        where: { id: userId },
        select: {
          enabled: true, accountNonLocked: true, kind: true, musicAccess: true, isPro: true, proExpiresAt: true, roleVersion: true,
          roles: { select: { role: { select: { name: true } } } },
        },
      })
    : null;
  // Phiên đã bị thu hồi (đổi mật khẩu, đăng xuất mọi thiết bị) ⇒ coi như khách.
  const phienChet = !!u && roleVersion !== undefined && !phienConHieuLuc(roleVersion, u.roleVersion);
  if (!u || phienChet || !u.enabled || !u.accountNonLocked || u.kind === 'AGENT') {
    return { userId: null, duoc: mode === 'EVERYONE', laChu: false };
  }
  const laChu = isAdminRoles(u.roles.map((r) => r.role.name));
  const laPro = u.isPro && (!u.proExpiresAt || u.proExpiresAt > new Date());
  const duoc = laChu || mode === 'EVERYONE' || u.musicAccess || (mode === 'PRO' && laPro);
  return { userId: userId!, duoc, laChu };
}

/** Whether the given viewer can use the music page (kept for older callers — `quyenNhac` is the real gate). */
export async function canAccessMusic(userId: number | undefined | null, _roles?: string[] | null): Promise<boolean> {
  return (await quyenNhac(userId)).duoc;
}

export async function setUserMusicAccess(userId: number, allowed: boolean) {
  return prisma.user.update({
    where: { id: userId },
    data: { musicAccess: allowed },
    select: { id: true, username: true, musicAccess: true },
  });
}
