'use client';

import { dichChia } from './chiaEn';
import { useNgonNgu } from './nen';

const giu = (t: string) => t;
/** `dich(câu tiếng Việt)` ⇒ câu theo ngôn ngữ giao diện (trang tra cứu chia động từ). */
export const useDich = (): ((t: string) => string) => (useNgonNgu() === 'en' ? dichChia : giu);
