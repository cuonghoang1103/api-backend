import type { Prisma } from '@prisma/client';

/**
 * Tên vai trò quản trị trong CSDL có thể là `ROLE_ADMIN` (seed), `ADMIN` hay `admin` (đặt từ trang quản trị). `requireAdmin` bỏ
 * tiền tố và không phân biệt hoa thường; truy vấn tìm tài khoản quản trị phải theo đúng luật đó, đừng so `in: ['ADMIN', …]`.
 */
export const TEN_VAI_QUAN_TRI = ['admin', 'role_admin', 'superadmin', 'super_admin', 'role_superadmin'] as const;

export const laTenVaiQuanTri = (ten: string): boolean => (TEN_VAI_QUAN_TRI as readonly string[]).includes(ten.toLowerCase());

/** Điều kiện cho `prisma.role`. */
export const LA_VAI_QUAN_TRI = {
  OR: TEN_VAI_QUAN_TRI.map((equals) => ({ name: { equals, mode: 'insensitive' as const } })),
} satisfies Prisma.RoleWhereInput;

/** Điều kiện cho `prisma.user`: có ít nhất một vai trò quản trị. */
export const CO_VAI_QUAN_TRI = { roles: { some: { role: LA_VAI_QUAN_TRI } } } satisfies Prisma.UserWhereInput;
