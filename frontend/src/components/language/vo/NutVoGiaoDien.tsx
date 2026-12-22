'use client';

import { useTranslation } from '@/context/LocaleContext';
import type { KhoaVo, Vo } from '@/lib/voGiaoDien';
import { NutPhongCach } from './NutPhongCach';
import s from './nutVo.module.css';

const MO = { vi: 'Đổi lúc nào cũng được, tiến độ và đáp án giữ nguyên.', en: 'Switch any time. Your progress and answers stay.' };

/** Chỗ thứ hai để đổi phong cách: cuối trang tổng quan và trong ngăn Công cụ. Chỗ chính là nút trên thanh trên cùng. */
export function NutVoGiaoDien({ khoa, vo }: { khoa: KhoaVo; vo: Vo }) {
  return (
    <div className={s.o}>
      <NutPhongCach khoa={khoa} vo={vo} lop={s.nut} />
      <small>{MO[useTranslation().locale === 'vi' ? 'vi' : 'en']}</small>
    </div>
  );
}
