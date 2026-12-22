'use client';

import { IELTS } from './data';
import { TrangIelts } from './dia/TrangIelts';

/** Khoá IELTS Tập 1 — nội dung ở data.ts + ngay/, bộ khung ở components/sach-hoc, giao diện ở dia/. */
export default function IeltsPage() {
  return <TrangIelts course={IELTS} href="/language/en/ielts" ten="IELTS" />;
}
