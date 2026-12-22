'use client';

import { TrangIelts } from '../dia/TrangIelts';
import { IELTS_T4 } from './data';

/** IELTS Tập 4 — nội dung ở data.ts + ngay/, bộ khung ở components/sach-hoc, giao diện ở ../dia/. */
export default function IeltsTap4Page() {
  return <TrangIelts course={IELTS_T4} href="/language/en/ielts/tap-4" ten="IELTS Tập 4" />;
}
