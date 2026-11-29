'use client';

import TrangGame from '../TrangGame';
import { GAME_TAI_THINH } from '../danhMuc';
import ManTaiThinh, { CanhLeHoiXemThu } from './ManTaiThinh';

/** 🏮 Gấu Tai Thính — nguyên mẫu web (29/11/2026), chưa gắn vào menu. */
export default function TaiThinhPage() {
  return <TrangGame game={GAME_TAI_THINH} canh={<CanhLeHoiXemThu />} Man={ManTaiThinh} />;
}
