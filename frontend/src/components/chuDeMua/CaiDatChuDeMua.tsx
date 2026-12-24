'use client';
/** Cài đặt → Giao diện → "Chủ đề mùa và lễ". Lưới chọn nằm ở BangChonChuDe.tsx, dùng chung với bảng mở nhanh ở thanh trên. */
import dynamic from 'next/dynamic';
import { Flower2 } from 'lucide-react';
import { SettingsCard } from '@/components/settings/primitives';
import { useTranslation } from '@/context/LocaleContext';
import { useDomChuDe } from '@/lib/chuDeMua/useChuDeMua';
import LoiChaoMua from './LoiChaoMua';

const LuoiChuDe = dynamic(() => import('./BangChonChuDe').then((m) => m.LuoiChuDe), { ssr: false });

export default function CaiDatChuDeMua() {
  const vi = useTranslation().locale === 'vi', { giamClass } = useDomChuDe();
  return (
    <SettingsCard title={vi ? 'Chủ đề mùa và lễ' : 'Seasons and holidays'} icon={<Flower2 className="h-4 w-4" />}
      description={vi ? 'Mỗi mùa, mỗi lễ một cảnh nhỏ cùng CuongMini ở khoảng trống của trang; mùa đông thì có tuyết. Bấm để thử ngay trên trang này. Mức Nhẹ thì mọi thứ đứng yên, hợp máy yếu; chưa chọn thì máy chậm tự về mức này.' : 'Each season and holiday is a small scene with CuongMini in an empty spot on the page; winter brings snow. Click one to try it here. Light keeps everything still for slower machines, and a slow machine switches to it unless you choose otherwise.'}>
      <LuoiChuDe />
      {giamClass && <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>{vi ? 'Bạn đang bật Giảm chuyển động của web nên mọi thứ đứng yên.' : 'Reduce motion is on, so everything stays still.'}</p>}
      {vi && <LoiChaoMua className="mt-3" />}
    </SettingsCard>
  );
}
