'use client';

import { TrangIelts } from '../dia/TrangIelts';
import { IELTS_T3 } from './data';
import { IELTS_T3_EN } from '../ten-en/tap3';

/** IELTS Tập 3 — nội dung ở data.ts + ngay/, bộ khung ở components/sach-hoc, giao diện ở ../dia/. */
export default function IeltsTap3Page() {
  return <TrangIelts course={IELTS_T3} en={IELTS_T3_EN} href="/language/en/ielts/tap-3" ten="IELTS Tập 3" />;
}
