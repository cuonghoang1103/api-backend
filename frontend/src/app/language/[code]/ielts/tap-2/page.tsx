'use client';

import { TrangIelts } from '../dia/TrangIelts';
import { IELTS_T2 } from './data';
import { IELTS_T2_EN } from '../ten-en/tap2';

/** IELTS Tập 2 — nội dung ở data.ts + ngay/, bộ khung ở components/sach-hoc, giao diện ở ../dia/. */
export default function IeltsTap2Page() {
  return <TrangIelts course={IELTS_T2} en={IELTS_T2_EN} href="/language/en/ielts/tap-2" ten="IELTS Tập 2" />;
}
