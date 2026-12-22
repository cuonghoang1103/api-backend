'use client';

import { ArrowLeftRight } from 'lucide-react';
import { useTranslation } from '@/context/LocaleContext';
import type { Vo } from '@/lib/voGiaoDien';
import s from './nutVo.module.css';

const CHU = {
  vi: { moi: 'Về giao diện cũ', cu: 'Dùng giao diện mới', mo: 'Đổi lúc nào cũng được, tiến độ và đáp án giữ nguyên.' },
  en: { moi: 'Back to the old design', cu: 'Use the new design', mo: 'Switch any time. Your progress and answers stay.' },
};

/** Nút đổi giao diện mới / cũ. Màu theo biến --lh-* của khung sách học nên hợp với cả hai bản. */
export function NutVoGiaoDien({ vo, doi }: { vo: Vo; doi: () => void }) {
  const c = CHU[useTranslation().locale === 'vi' ? 'vi' : 'en'];
  return (
    <div className={s.o}>
      <button type="button" className={s.nut} onClick={() => { doi(); window.scrollTo({ top: 0 }); }}><ArrowLeftRight size={16} aria-hidden /> {c[vo]}</button>
      <small>{c.mo}</small>
    </div>
  );
}
