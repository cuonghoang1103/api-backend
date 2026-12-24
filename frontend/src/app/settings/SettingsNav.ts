import { dich } from '../../lib/dich';
/**
 * Single source of truth for the /settings section list.
 *
 * The layout sidebar, the mobile tab strip and the /settings index cards
 * all read this. Adding a section = one entry here plus the page file;
 * there is no second list to keep in sync (the previous nav had exactly
 * one hardcoded link, to /settings/notifications, which is how
 * /settings/account ended up shipped but unreachable).
 */

export interface SettingsSection {
  href: string;
  label: string;
  /** lucide-react icon name; the components map it to a component. */
  icon: string;
  description: string;
}

export const SETTINGS_SECTIONS: SettingsSection[] = [
  {
    href: '/settings/profile',
    get label() { return dich('Hồ sơ', 'Profile'); },
    icon: 'User',
    get description() { return dich('Tên hiển thị, ảnh đại diện, tiểu sử, liên kết mạng xã hội', 'Display name, avatar, bio and social links'); },
  },
  {
    href: '/settings/notifications',
    get label() { return dich('Thông báo', 'Notifications'); },
    icon: 'Bell',
    get description() { return dich('Loại thông báo muốn nhận, âm thanh riêng cho từng loại, âm lượng', 'Which notifications you get, a sound for each type, volume'); },
  },
  {
    href: '/settings/appearance',
    get label() { return dich('Giao diện', 'Appearance'); },
    icon: 'Palette',
    get description() { return dich('Chế độ sáng/tối, ngôn ngữ hiển thị, giảm chuyển động', 'Light or dark mode, display language, reduced motion'); },
  },
  {
    href: '/settings/privacy',
    get label() { return dich('Riêng tư', 'Privacy'); },
    icon: 'Lock',
    get description() { return dich('Ai được nhắn tin cho bạn, danh sách người đã chặn', 'Who can message you, and the people you have blocked'); },
  },
  {
    href: '/settings/security',
    get label() { return dich('Bảo mật', 'Security'); },
    icon: 'ShieldCheck',
    get description() { return dich('Đổi mật khẩu, xác thực email, lịch sử đăng nhập gần nhất', 'Change your password, verify your email, see your last login'); },
  },
  {
    href: '/settings/account',
    get label() { return dich('Tài khoản & Dữ liệu', 'Account & data'); },
    icon: 'Database',
    get description() { return dich('Thông tin tài khoản, tải bản sao dữ liệu, yêu cầu xoá tài khoản', 'Account details, download a copy of your data, request account deletion'); },
  },
];
