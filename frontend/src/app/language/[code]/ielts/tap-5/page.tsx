'use client';

import { TrangIelts } from '../dia/TrangIelts';
import { IELTS_T5 } from './data';
import { IELTS_T5_EN } from '../ten-en/tap5';

/** IELTS Tập 5 — nội dung ở data.ts + ngay/, bộ khung ở components/sach-hoc, giao diện ở ../dia/. */
export default function IeltsTap5Page() {
  return <TrangIelts course={IELTS_T5} en={IELTS_T5_EN} href="/language/en/ielts/tap-5" ten="IELTS Tập 5" />;
}
