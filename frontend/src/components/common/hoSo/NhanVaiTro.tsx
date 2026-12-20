'use client';

/**
 * Nhãn vai trò (ADMIN / Pro / giảng viên / thành viên) — giai đoạn "thẻ hồ sơ" (20/12/2026).
 *
 * Ý tưởng học từ diễn đàn XenForo (fuexam.me): vai trò hiện thành NHÃN NHỎ, chữ thường 11–12px, viền mảnh, đứng thành
 * một hàng dưới tên — không phải huy hiệu to, không emoji. Chỉ vai trò cao nhất (quản trị) được "lấp lánh": một vệt
 * sáng quét chéo qua nhãn mỗi ~4 giây + viền phát sáng nhẹ. Pro có vệt sáng mờ hơn. Mọi hiệu ứng tắt khi người dùng bật
 * `prefers-reduced-motion` (xem `ui-v2.css` mục 1l). Màu theo hệ tím của cuongthai.com, KHÔNG chép CSS của fuexam.
 */

import { BadgeCheck, Bot, Crown, GraduationCap, ShieldCheck } from 'lucide-react';

export type VaiTro = 'admin' | 'pro' | 'giangvien' | 'bot' | 'thanhvien';

const NHAN: Record<VaiTro, { chu: string; Icon: typeof Crown | null }> = {
  admin: { chu: 'Quản trị viên', Icon: ShieldCheck },
  pro: { chu: 'Pro', Icon: Crown },
  giangvien: { chu: 'Giảng viên', Icon: GraduationCap },
  bot: { chu: 'Bot AI', Icon: Bot },
  thanhvien: { chu: 'Thành viên', Icon: null },
};

/** Suy vai trò từ dữ liệu `GET /users/:id` (`roles` = tên vai trò, `isPro` đã tính sẵn ở server — admin luôn là Pro). */
export function vaiTroTu(roles: string[] | undefined | null, isPro?: boolean | null, laBot = false): VaiTro[] {
  // Tài khoản bot bản tin (botRegistry) — nói rõ là bot, không gắn nhãn người.
  if (laBot) return ['bot'];
  const r = roles ?? [];
  const ds: VaiTro[] = [];
  if (r.some((x) => /^(role_)?(admin|superadmin|super_admin)$/i.test(x))) ds.push('admin');
  if (r.some((x) => /teacher|lecturer|giang_?vien/i.test(x))) ds.push('giangvien');
  // Admin đã mặc nhiên là Pro — hiện thêm nhãn Pro cạnh "Quản trị viên" chỉ làm rối.
  if (isPro && !ds.includes('admin')) ds.push('pro');
  if (ds.length === 0) ds.push('thanhvien');
  return ds;
}

export function NhanVaiTro({ vaiTro, nho = false }: { vaiTro: VaiTro; nho?: boolean }) {
  const { chu, Icon } = NHAN[vaiTro];
  return (
    <span className={`ct-nhan-vt ct-nhan-vt--${vaiTro}${nho ? ' ct-nhan-vt--nho' : ''}`}>
      {Icon && <Icon aria-hidden className="ct-nhan-vt__icon" strokeWidth={2.25} />}
      <span className="ct-nhan-vt__chu">{chu}</span>
    </span>
  );
}

/** Dấu tích cạnh tên của quản trị viên (tài khoản chính chủ của trang). */
export function DauTichXacMinh({ cao = 16 }: { cao?: number }) {
  return (
    <BadgeCheck
      className="ct-dau-tich"
      style={{ width: cao, height: cao }}
      strokeWidth={2.25}
      aria-label="Tài khoản chính chủ"
      role="img"
    />
  );
}
