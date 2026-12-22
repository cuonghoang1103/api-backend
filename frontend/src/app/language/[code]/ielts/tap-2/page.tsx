'use client';

import { TrangIelts } from '../dia/TrangIelts';
import { IELTS_T2 } from './data';

/** IELTS Tập 2 — nội dung ở data.ts + ngay/, bộ khung ở components/sach-hoc, giao diện ở ../dia/. */
export default function IeltsTap2Page() {
  return <TrangIelts course={IELTS_T2} href="/language/en/ielts/tap-2" ten="IELTS Tập 2" />;
}
