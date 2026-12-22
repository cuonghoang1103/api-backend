'use client';

import { useTranslation } from '@/context/LocaleContext';
import TrangGame from '../TrangGame';
import { GAME_TAI_THINH } from '../danhMuc';
import ManTaiThinh, { CanhLeHoiXemThu } from './ManTaiThinh';

/** 🏮 Gấu Tai Thính — ja · zh · en (29/11/2026). */
export default function TaiThinhPage() {
  return <TrangGame game={GAME_TAI_THINH[useTranslation().locale]} canh={<CanhLeHoiXemThu />} Man={ManTaiThinh} />;
}
