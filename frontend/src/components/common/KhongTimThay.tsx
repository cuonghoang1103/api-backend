'use client';

import { useEffect, useState } from 'react';
import { BookOpen, House, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useTranslation } from '@/context/LocaleContext';
import { OPEN_PALETTE_EVENT } from '@/components/layout/nav/navLabels';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';

const CHU = {
  en: {
    trang: ['Page not found', 'This address does not exist, or the page has moved. Search for it or start from one of these.'],
    khoa: ['Course not found', 'This course does not exist or has not been published yet. Search for another one or browse the full list.'],
    tim: 'Search the site', khoaHoc: 'Courses', trangChu: 'Home',
  },
  vi: {
    trang: ['Không tìm thấy trang', 'Địa chỉ này không tồn tại hoặc trang đã chuyển đi. Bạn thử tìm lại, hoặc đi tiếp từ đây nhé.'],
    khoa: ['Không tìm thấy khoá học', 'Khoá học này không tồn tại hoặc chưa được xuất bản. Bạn thử tìm khoá khác hoặc xem toàn bộ danh sách nhé.'],
    tim: 'Tìm kiếm', khoaHoc: 'Khoá học', trangChu: 'Trang chủ',
  },
};

export default function KhongTimThay() {
  const { locale } = useTranslation();
  const t = CHU[locale];
  // Đọc sau khi gắn: middleware viết lại đường dẫn nên máy chủ không biết địa chỉ người dùng gõ (đọc lúc vẽ ⇒ lệch hydrate).
  const [laKhoa, setLaKhoa] = useState(false);
  useEffect(() => setLaKhoa(window.location.pathname.startsWith('/courses/')), []);
  const [tieuDe, moTa] = laKhoa ? t.khoa : t.trang;
  return (
    <div className="mx-auto flex min-h-[80vh] max-w-2xl items-center justify-center px-4 pb-16 pt-24">
      <div className="w-full">
        <div className="flex items-end justify-center gap-3" aria-hidden="true">
          <CuongMiniRobot size={132} mood="boiRoi" />
          <p className="pb-3 font-ct-heading text-ct-display text-ct-text-3">404</p>
        </div>
        <h1 className="sr-only">{tieuDe}</h1>
        <EmptyState
          title={tieuDe}
          description={moTa}
          className="py-6"
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button leftIcon={<Search size={16} />} onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}>{t.tim}</Button>
              <Button variant="secondary" href="/courses" leftIcon={<BookOpen size={16} />}>{t.khoaHoc}</Button>
              <Button variant="secondary" href="/" leftIcon={<House size={16} />}>{t.trangChu}</Button>
            </div>
          }
        />
      </div>
    </div>
  );
}
