'use client';

/** Bản nhớ "đang học khoá nào" (mucTieuNgonNgu.ts), vẽ lại khi trang này hoặc tab khác ghi. Lần vẽ ở máy chủ: rỗng. */
import { useMemo, useSyncExternalStore } from 'react';
import { docNho, KHO_NHO, SU_KIEN_NHO, type NhoKhoa } from './mucTieuNgonNgu';

const nghe = (f: () => void) => { window.addEventListener(SU_KIEN_NHO, f); window.addEventListener('storage', f); return () => { window.removeEventListener(SU_KIEN_NHO, f); window.removeEventListener('storage', f); }; };
const doc = () => { try { return localStorage.getItem(KHO_NHO) ?? ''; } catch { return ''; } };

export function useNhoKhoa(): NhoKhoa {
  const tho = useSyncExternalStore(nghe, doc, () => '');
  return useMemo(() => docNho(tho), [tho]);
}
