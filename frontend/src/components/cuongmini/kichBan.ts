/** Đi kịch bản theo khung chính, dùng chung cho CuongMini và các bạn ở làng. */
import { useEffect, useState } from 'react';
import type { Khung } from './dang';

/** Vạch thời gian chung của mọi nhân vật nhỏ và của làng (ms). Mọi nhịp là bội của nó, nên nhiều người đổi hình trong cùng một khung thay vì mỗi người một khung. */
export const VACH = 45;
/** Đợi ít nhất `dai` rồi nổ đúng vạch. */
export const toiVach = (dai: number, vach = VACH, nay = performance.now()): number => { const con = vach - ((nay + dai) % vach); return dai + (con === vach ? 0 : con); };
export interface Nguon { khoa: string; ds: readonly Khung[]; /** lặp lại từ khung này */ tu?: number }
/** Khung đứng lâu nhất: hình thay cho cả kịch bản khi máy đặt giảm chuyển động hoặc avatar đứng yên. */
export const khungChinh = (ds: readonly Khung[]) => ds.reduce((a, b) => (b.giu > a.giu ? b : a)).d;
/** Đi hết kịch bản, từng khung một. Lặp thì tối đa chừng ba phút (ngủ quên), rồi đứng ở khung cuối. */
export function useKichBan(n: Nguon | null, chay: boolean): { b: Khung | null; i: number } {
  const [tt, datTt] = useState({ khoa: '', i: 0, dem: 0 }); const i = n && tt.khoa === n.khoa ? tt.i : 0; const dem = n && tt.khoa === n.khoa ? tt.dem : 0; const b = n ? n.ds[Math.min(i, n.ds.length - 1)] : null;
  useEffect(() => {
    if (!n || !b || !chay) return undefined; const cuoi = i >= n.ds.length - 1; if (cuoi && (n.tu === undefined || dem > 180_000)) return undefined;
    const h = window.setTimeout(() => datTt({ khoa: n.khoa, i: cuoi ? n.tu ?? 0 : i + 1, dem: dem + b.ms + b.giu }), toiVach(b.ms + b.giu)); return () => window.clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n?.khoa, i, dem, chay]);
  return { b, i };
}
export const ngheGiam = (f: () => void) => { const m = window.matchMedia?.('(prefers-reduced-motion: reduce)'); m?.addEventListener?.('change', f); return () => m?.removeEventListener?.('change', f); };
/* hỏi mỗi khung hình nên chỉ dựng truy vấn một lần; `matches` tự cập nhật */ let hoiGiam: MediaQueryList | undefined;
export const layGiam = () => !!(hoiGiam ??= window.matchMedia?.('(prefers-reduced-motion: reduce)'))?.matches || document.documentElement.classList.contains('reduce-motion');
