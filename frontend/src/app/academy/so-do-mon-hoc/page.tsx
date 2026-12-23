import type { Metadata } from 'next';
import { HydrationBoundary } from '@tanstack/react-query';
import { layAcademy } from '../_mayChu';
import SoDoMonHocClient from './SoDoMonHocClient';

export const metadata: Metadata = {
  title: 'FPTU subject map by term',
  description: 'Every FPT University term with its subjects, what each one is for, and a link to the notes and exercises.',
  alternates: { canonical: 'https://cuongthai.com/academy/so-do-mon-hoc' },
};

/** /academy/so-do-mon-hoc?faculty=&major=&combo= — máy chủ vẽ sẵn cho khách, xem ../page.tsx. */
export default async function TrangSoDo() {
  const san = await layAcademy();
  return san ? <HydrationBoundary state={san}><SoDoMonHocClient /></HydrationBoundary> : <SoDoMonHocClient />;
}
