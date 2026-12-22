/**
 * Music access control — governs who can see the /music page.
 *
 * A single global mode (AppSetting "music_access_mode") + a per-user
 * flag (User.musicAccess) used only in SPECIFIC mode:
 *   - ADMIN_ONLY (default): only admins.
 *   - SPECIFIC:  admins + users with musicAccess = true.
 *   - EVERYONE:  everyone, including logged-out guests.
 * Admins always have access regardless of mode.
 */

import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { phienConHieuLuc } from './phienDangNhap.js';

export type MusicAccessMode = 'ADMIN_ONLY' | 'SPECIFIC' | 'EVERYONE';

const MODE_KEY = 'music_access_mode';
const VALID_MODES: MusicAccessMode[] = ['ADMIN_ONLY', 'SPECIFIC', 'EVERYONE'];

function isAdminRoles(roles: string[] | undefined | null): boolean {
  return (roles ?? []).some((r) => /^(role_)?(admin|superadmin)$/i.test(r || ''));
}

export async function getMusicAccessMode(): Promise<MusicAccessMode> {
  const row = await prisma.appSetting.findUnique({ where: { key: MODE_KEY } });
  const v = (row?.value ?? 'ADMIN_ONLY') as MusicAccessMode;
  return VALID_MODES.includes(v) ? v : 'ADMIN_ONLY';
}

export async function setMusicAccessMode(mode: MusicAccessMode): Promise<MusicAccessMode> {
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
  // Pro vào được ở mọi mức (quyền lợi của gói); SPECIFIC thêm người được cấp riêng (musicAccess).
  const duoc = laChu || mode === 'EVERYONE' || laPro || (mode === 'SPECIFIC' && u.musicAccess);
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
