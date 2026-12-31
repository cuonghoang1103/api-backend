import { Suspense } from 'react';
import DienDan from '@/components/dien-dan/DienDan';

/** /forum — diễn đàn: Tìm nhóm đồ án (31/12/2026) + Thông báo của admin (có từ trước, giữ nguyên ở components/dien-dan/ThongBao.tsx). */
export default function ForumPage() {
  return <Suspense><DienDan /></Suspense>;
}
