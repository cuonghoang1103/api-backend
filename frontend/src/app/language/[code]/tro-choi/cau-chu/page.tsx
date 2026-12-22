'use client';

import { useParams } from 'next/navigation';
import { useTranslation } from '@/context/LocaleContext';
import TrangGame from '../TrangGame';
import { GAME_CAU_CHU } from '../danhMuc';
import { laNnGame } from '../khung';
import ManCauChu, { CanhHoXemThu } from './ManCauChu';

/** 🎣 Gấu Câu Chữ — ja · zh · en (29/11/2026). */
export default function CauChuPage() {
  const code = String(useParams().code);
  return <TrangGame game={GAME_CAU_CHU[useTranslation().locale]} canh={<CanhHoXemThu nn={laNnGame(code) ? code : 'ja'} />} Man={ManCauChu} />;
}
