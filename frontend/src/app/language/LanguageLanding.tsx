'use client';

/** Trang /language. Hai phong cách chung dữ liệu (useNgoaiNgu): Con phố (pho/) và Cổ điển (CoDienNgoaiNgu). */
import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { BaoDoiPhongCach } from '@/components/language/vo/NutPhongCach';
import { BaoLuiVo, GiuVoMoi, KhungChoVo, khungCho } from '@/components/language/vo/VoMoi';
import { useTranslation } from '@/context/LocaleContext';
import { useVoGiaoDien } from '@/lib/useVoGiaoDien';
import CoDienNgoaiNgu from './CoDienNgoaiNgu';

const ConPho = dynamic(() => import('./pho/ConPho'), { loading: khungCho('sanh') });

/** `daiApp`: dải tải app CT Language (component máy chủ, dựng ở page.tsx — biết app đã lên App Store chưa). */
export default function LanguageLanding({ daiApp: hai }: { daiApp?: { vi: ReactNode; en: ReactNode } }) {
  const nn = useTranslation().locale === 'vi' ? 'vi' : 'en';
  const daiApp = hai?.[nn];
  const { vo, sanSang } = useVoGiaoDien('sanh');
  if (!sanSang) return <KhungChoVo />;
  return (
    <>
      <BaoLuiVo khoa="sanh" />
      <BaoDoiPhongCach khoa="sanh" />
      {vo === 'moi' ? <GiuVoMoi khoa="sanh"><ConPho daiApp={daiApp} /></GiuVoMoi> : <CoDienNgoaiNgu daiApp={daiApp} />}
    </>
  );
}
