'use client';

import { useTranslation } from '@/context/LocaleContext';
import TrangGame from '../TrangGame';
import { GAME_DOI_DAP } from '../danhMuc';
import ManDoiDap, { CanhDoiDapXemThu } from './ManDoiDap';

/** 💬 Gấu Đối Đáp — ja · zh · en (29/11/2026). */
export default function DoiDapPage() {
  return <TrangGame game={GAME_DOI_DAP[useTranslation().locale]} canh={<CanhDoiDapXemThu />} Man={ManDoiDap} />;
}
