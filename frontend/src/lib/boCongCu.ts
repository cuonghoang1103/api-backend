/**
 * 🧰 Bộ công cụ — kiểu dữ liệu, gọi API, và ô "đã cài" (lưu theo máy, dùng CHUNG mọi khoá).
 * Nguồn: `content/bo-cong-cu/`, máy chủ trả qua `GET /api/v1/bo-cong-cu[/khoa/:slug]` (src/services/boCongCu/boCongCu.ts).
 */
import { useEffect, useState, useSyncExternalStore } from 'react';
import api from '@/lib/api';
import { doanHdh, type BoCongCuKhoa, type HeDieuHanh } from './boCongCuThuan';

export * from './boCongCuThuan';

const boNho = new Map<string, Promise<BoCongCuKhoa | null>>();
/** null = khoá không cần cài gì (404) hoặc không gọi được. Lỗi mạng thì không nhớ, lần sau gọi lại. */
export function layBoCongCuKhoa(slug: string): Promise<BoCongCuKhoa | null> {
  const cu = boNho.get(slug); if (cu) return cu;
  const p = api.get(`/bo-cong-cu/khoa/${encodeURIComponent(slug)}`).then((r) => (r.data?.data ?? null) as BoCongCuKhoa | null)
    .catch((e: { response?: { status?: number } }) => { if (e?.response?.status !== 404) boNho.delete(slug); return null; });
  boNho.set(slug, p); return p;
}
export function useBoCongCu(slug: string, bat = true): { data: BoCongCuKhoa | null; dangTai: boolean } {
  const [st, dat] = useState<{ slug: string; data: BoCongCuKhoa | null; xong: boolean }>({ slug, data: null, xong: false });
  useEffect(() => {
    if (!bat) return;
    let huy = false;
    void layBoCongCuKhoa(slug).then((data) => { if (!huy) dat({ slug, data, xong: true }); });
    return () => { huy = true; };
  }, [slug, bat]);
  const dung = st.slug === slug;
  return { data: dung ? st.data : null, dangTai: bat && !(dung && st.xong) };
}

/* ── Ô "đã cài": { <id>: tên nơi đánh dấu } ─────────────────────────────── */
const KHOA_LUU = 'bcc:da-cai'; const SU_KIEN = 'bcc:doi';
type DaCai = Record<string, string>;
const TRONG: DaCai = {};
let tho: string | null = null; let anh: DaCai = TRONG;
function docDaCai(): DaCai {
  if (typeof window === 'undefined') return TRONG;
  let s: string | null = null; try { s = localStorage.getItem(KHOA_LUU); } catch { return anh; }
  if (s === tho) return anh;
  tho = s;
  try { const o = s ? JSON.parse(s) : {}; anh = o && typeof o === 'object' && !Array.isArray(o) ? (o as DaCai) : TRONG; } catch { anh = TRONG; }
  return anh;
}
export function datDaCai(id: string, bat: boolean, noi: string) {
  const o = { ...docDaCai() }; if (bat) o[id] = noi; else delete o[id];
  try { localStorage.setItem(KHOA_LUU, JSON.stringify(o)); } catch { tho = null; anh = o; }
  window.dispatchEvent(new Event(SU_KIEN));
}
const nghe = (f: () => void) => { window.addEventListener(SU_KIEN, f); window.addEventListener('storage', f); return () => { window.removeEventListener(SU_KIEN, f); window.removeEventListener('storage', f); }; };
export const useDaCai = (): DaCai => useSyncExternalStore(nghe, docDaCai, () => TRONG);

/* ── Hệ điều hành: đoán theo trình duyệt, người học đổi thì nhớ ─────────── */
const KHOA_HDH = 'bcc:hdh';
export function useHdh(): [HeDieuHanh, (h: HeDieuHanh) => void] {
  const [h, dat] = useState<HeDieuHanh>('windows');
  useEffect(() => {
    let luu: string | null = null; try { luu = localStorage.getItem(KHOA_HDH); } catch { /* chế độ riêng tư */ }
    dat(luu === 'windows' || luu === 'macos' || luu === 'linux' ? luu : doanHdh(navigator.userAgent));
  }, []);
  return [h, (x) => { dat(x); try { localStorage.setItem(KHOA_HDH, x); } catch { /* bỏ qua */ } }];
}
