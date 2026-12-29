'use client';
/** Một trạng thái loa cho cả web: nút cạnh robot, nút ở sảnh ngoại ngữ, công tắc trong Cài đặt đều đọc và ghi ở đây. */
import { useCallback } from 'react';
import { usePreferencesStore } from '@/store/preferencesStore';

export const tiengDangTat = (): boolean => usePreferencesStore.getState().tiengRobot === false;
/** Hai máy phát (phatTieng.ts, tiengCuongMini.ts) tự nghe cài đặt này và im ngay khi nó tắt, dù tắt từ đâu. */
export function datTiengTat(tat: boolean): void { usePreferencesStore.getState().setTiengRobot(!tat); }
export function useTiengRobot(): { bat: boolean; doi: () => void } { const bat = usePreferencesStore((s) => s.tiengRobot) !== false; const doi = useCallback(() => datTiengTat(!tiengDangTat()), []); return { bat, doi }; }
