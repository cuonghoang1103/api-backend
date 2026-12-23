'use client';

/**
 * Tên cũ của khung và nhãn Pro ở bảng tin. Từ 23/12/2026 vẽ bằng bộ dùng chung `components/nguoi-dung` để mọi nơi một kiểu;
 * chỗ mới thì gọi thẳng `AnhNguoiDung`, `TenNguoiDung`.
 * Người thường ⇒ trả nguyên `children`, không bọc thêm lớp nào.
 */
import { AnhNguoiDung, HuyHieuMuc, docMuc, type CoMuc } from '@/components/nguoi-dung';

type NguoiCoMuc = CoMuc & { isPro?: boolean | null };

export default function ProAvatarRing({ nguoi, co = 32, children }: { nguoi?: NguoiCoMuc | null; co?: number; children: React.ReactNode }) {
  const muc = docMuc(nguoi);
  if (!muc) return <>{children}</>;
  return <AnhNguoiDung ten="" co={co} muc={muc} tinh={nguoi?.tinh} anDau>{children}</AnhNguoiDung>;
}

export function ProTag({ nguoi }: { nguoi?: NguoiCoMuc | null }) {
  return <HuyHieuMuc muc={docMuc(nguoi)} />;
}
