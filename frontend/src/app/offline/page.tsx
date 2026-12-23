'use client';
import { House, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/context/LocaleContext';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';

export default function OfflinePage() {
  const { locale } = useTranslation();
  const L = (vi: string, en: string) => (locale === 'en' ? en : vi);
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md p-6 text-center">
        <CuongMiniRobot size={120} mood="matMang" className="mx-auto mb-4" />
        <h1 className="mb-2 text-2xl font-semibold text-text-primary">{L('Bạn đang ngoại tuyến', 'You are offline')}</h1>
        <p className="mb-6 text-sm leading-relaxed text-text-secondary">
          {L('Không có kết nối mạng. Vài trang bạn đã mở trước đó vẫn xem lại được.', 'There is no network connection. Some pages you opened before are still available.')}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button leftIcon={<RefreshCcw size={16} />} onClick={() => window.location.reload()}>{L('Thử lại', 'Try again')}</Button>
          <Button variant="secondary" href="/" leftIcon={<House size={16} />}>{L('Về trang chủ', 'Home')}</Button>
        </div>
      </div>
    </div>
  );
}
