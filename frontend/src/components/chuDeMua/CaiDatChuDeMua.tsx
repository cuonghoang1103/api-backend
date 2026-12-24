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
      description={vi ? 'Mỗi mùa, mỗi lễ một cảnh nhỏ cùng CuongMini ở khoảng trống của trang; mùa đông thì có tuyết. Bấm để thử ngay trên trang này. Mặc định là đầy đủ hiệu ứng; trang mà giật liên tục khi cuộn thì lần mở đó tự về Nhẹ, trừ khi bạn đã chọn. Nút tròn nhỏ ở góc dưới bên trái tắt bật nhanh, giữ nút để mở bảng này.' : 'Each season and holiday is a small scene with CuongMini in an empty spot on the page; winter brings snow. Click one to try it here. Effects are full by default; if scrolling keeps stuttering, that visit drops to Light unless you have chosen a level. The small round button in the bottom left corner turns effects on and off, and holding it opens this list.'}>
      <LuoiChuDe />
      {giamClass && <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>{vi ? 'Bạn đang bật Giảm chuyển động của web nên mọi thứ đứng yên.' : 'Reduce motion is on, so everything stays still.'}</p>}
      {vi && <LoiChaoMua className="mt-3" />}
    </SettingsCard>
  );
}
