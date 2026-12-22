import type { ReactNode } from 'react';
import LamMoiTheoNgonNgu from '@/components/appsite/LamMoiTheoNgonNgu';
import { KhungApp } from '@/components/appsite/ui';
import { siteNguoiXem } from './site';

// Đọc cookie ngôn ngữ ⇒ dựng theo từng lượt (dữ liệu bên trong vẫn đệm: App Store 1 giờ, số liệu 5 phút).
export const dynamic = 'force-dynamic';

/** Trang chủ app CT Courses (17/11/2026) — khung + thanh mục con + chân trang dùng chung (`components/appsite`). */
export default function CtCoursesAppLayout({ children }: { children: ReactNode }) {
  return (
    <KhungApp site={siteNguoiXem()}>
      <LamMoiTheoNgonNgu />
      {children}
    </KhungApp>
  );
}
