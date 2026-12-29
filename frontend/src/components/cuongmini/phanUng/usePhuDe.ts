'use client';
/** Chữ trên đầu CuongMini bằng tiếng gì: theo Cài đặt → CuongMini, KHÔNG theo ngôn ngữ giao diện (chủ web để giao diện tiếng Anh mà vẫn muốn chữ Việt). Mặc định tiếng Việt; 'tat' là không hiện chữ. */
import { usePreferencesStore } from '@/store/preferencesStore';
import { docPhuDe, type PhuDe } from '../tieng/boTieng';

export const usePhuDe = (): PhuDe => docPhuDe(usePreferencesStore((s) => s.phuDe));
