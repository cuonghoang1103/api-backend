/**
 * Icon + màu của từng mục cài đặt (21/12/2026) — Phosphor duotone, mỗi mục một màu riêng kiểu menu Facebook, thay
 * icon lucide trong ô tím. Khoá = trường `icon` của SETTINGS_SECTIONS (giữ tên cũ để không phải đổi danh sách mục).
 * Màu ≥ 3:1 trên nền trắng; theme tối được nâng sáng bằng `.ct-icon-tone` (styles/ui-v3.css).
 */
import { UserCircle } from '@phosphor-icons/react/dist/csr/UserCircle';
import { Bell } from '@phosphor-icons/react/dist/csr/Bell';
import { Palette } from '@phosphor-icons/react/dist/csr/Palette';
import { LockKey } from '@phosphor-icons/react/dist/csr/LockKey';
import { ShieldCheck } from '@phosphor-icons/react/dist/csr/ShieldCheck';
import { Database } from '@phosphor-icons/react/dist/csr/Database';
import { GearSix } from '@phosphor-icons/react/dist/csr/GearSix';
import type { Icon as PhIcon } from '@phosphor-icons/react/dist/lib/types';

export const SETTINGS_ICON: Record<string, { icon: PhIcon; tone: string }> = {
  User: { icon: UserCircle, tone: '#2563EB' },
  Bell: { icon: Bell, tone: '#C2410C' },
  Palette: { icon: Palette, tone: '#DB2777' },
  Lock: { icon: LockKey, tone: '#0F766E' },
  ShieldCheck: { icon: ShieldCheck, tone: '#15803D' },
  Database: { icon: Database, tone: '#52525B' },
};

export const SETTINGS_ICON_MAC_DINH = { icon: GearSix, tone: '#52525B' };
