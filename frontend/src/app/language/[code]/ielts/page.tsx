'use client';

import { IELTS } from './data';
import { IELTS_T1_EN } from './ten-en/tap1';
import { TrangIelts } from './dia/TrangIelts';

/** Khoá IELTS Tập 1 — nội dung ở data.ts + ngay/, bộ khung ở components/sach-hoc, giao diện ở dia/. */
export default function IeltsPage() {
  return <TrangIelts course={IELTS} en={IELTS_T1_EN} href="/language/en/ielts" ten="IELTS" />;
}
