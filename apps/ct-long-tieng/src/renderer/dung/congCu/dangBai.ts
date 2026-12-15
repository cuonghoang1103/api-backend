/**
 * Công cụ Trợ lý — LỊCH ĐĂNG BÀI (đợt N): `hang_dang_bai` (xem / them / sua). Logic ở main (`main/dangBai/mcp.ts`);
 * ở đây chỉ chuyển tiếp qua cầu. KHÔNG có hành động duyệt / đăng — người dùng tự duyệt trong app.
 */
import type { XuLyCongCu } from './index';

export const CONG_CU_DANG_BAI: Record<string, XuLyCongCu> = {
  hang_dang_bai: async (o) => window.ctlt.dangBai.mcp(o),
};
