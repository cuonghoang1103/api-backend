'use client';
/** Từ đã thuộc của người học (lưu theo tài khoản) và đọc to một từ bằng giọng của máy. Dùng chung ở phòng ôn và trang môn. */
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useAuthStore } from '@/store/authStore';
import { phongThiApi, type TuKhoa } from './api';

let bo: ReadonlySet<string> = new Set(); let daNap = false; const nghe = new Set<() => void>();
const dat = (x: Iterable<string>) => { bo = new Set(x); nghe.forEach((f) => f()); };
const nghen = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };
export const khoaTuDe = (t: Pick<TuKhoa, 'tu' | 'nn'>) => `${t.nn}:${t.tu.toLowerCase()}`;

export function useTuThuoc() {
  const ds = useSyncExternalStore(nghen, () => bo, () => bo); const dangNhap = useAuthStore((x) => x.isAuthenticated);
  useEffect(() => { if (dangNhap && !daNap) { daNap = true; phongThiApi.tuThuoc().then((r) => dat([...r.data.data, ...bo])).catch(() => { daNap = false; }); } }, [dangNhap]);
  const doi = useCallback((t: Pick<TuKhoa, 'tu' | 'nn'>, thuoc: boolean) => {
    const k = khoaTuDe(t); const truoc = bo; const moi = new Set(bo); if (thuoc) moi.add(k); else moi.delete(k); dat(moi);
    if (dangNhap) phongThiApi.ghiTuThuoc(thuoc ? { them: [k] } : { bo: [k] }).catch(() => dat(truoc));
  }, [dangNhap]);
  return { thuoc: ds, doi };
}

const MA_GIONG = { en: 'en-US', ja: 'ja-JP', zh: 'zh-CN' } as const;
export const coGiong = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export function docTu(chu: string, nn: TuKhoa['nn'], cham = false) {
  if (!coGiong()) return;
  const s = window.speechSynthesis; const u = new SpeechSynthesisUtterance(chu); u.lang = MA_GIONG[nn]; u.rate = cham ? 0.65 : 0.92;
  const g = s.getVoices().filter((v) => v.lang.replace('_', '-').startsWith(MA_GIONG[nn].slice(0, 2))); const v = g.find((x) => x.lang.replace('_', '-') === MA_GIONG[nn] && x.localService) ?? g[0]; if (v) u.voice = v;
  s.cancel(); setTimeout(() => s.speak(u), 30); // WebKit bỏ câu nói gọi cùng nhịp với cancel()
}
