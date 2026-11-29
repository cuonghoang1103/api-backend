'use client';

import TrangGame from '../TrangGame';
import { GAME_CAU_CHU } from '../danhMuc';
import ManCauChu, { CanhHoXemThu } from './ManCauChu';

/** 🎣 Gấu Câu Chữ — nguyên mẫu web (29/11/2026), chưa gắn vào menu. */
export default function CauChuPage() {
  return <TrangGame game={GAME_CAU_CHU} canh={<CanhHoXemThu />} Man={ManCauChu} />;
}
