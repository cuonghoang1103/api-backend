/** Canvas cho các mùa khác (cánh hoa, lá, đốm nắng) và pháo hoa năm mới: độ phân giải 1×, 30 khung/giây, ẩn tab thì dừng. */
import type { Mua } from '@/lib/chuDeMua/logic';
import { matThanh } from './dieuKhien';
import { soHat, veKhung } from './veHat';

export function chayCanvasMua(cv: HTMLCanvasElement, o: { mua: Mua; toi: boolean; phaoHoa: boolean; it: boolean }): () => void {
  const c = cv.getContext('2d'); if (!c) return () => undefined;
  let w = 0, h = 0, mat = 0, raf = 0, cuoi = 0; const goc = performance.now() - 40_000, co = () => { w = window.innerWidth; h = window.innerHeight; mat = matThanh(); cv.width = w; cv.height = h; };
  const so = (): [number, number, number] => (o.mua === 'dong' ? [0, 0, 0] : (soHat(w, o.it).map((n) => Math.ceil(n * 0.24)) as [number, number, number]));
  const vong = (l: number) => { raf = requestAnimationFrame(vong); if (l - cuoi < 32) return; cuoi = l; veKhung(c, { w, h, dpr: 1, t: (l - goc) / 1000, mua: o.mua, toi: o.toi, rong: w < 700 ? w * 0.86 : Math.min(1290, w * 0.9), mat, phaoHoa: o.phaoHoa }, so()); };
  const an = () => { cancelAnimationFrame(raf); raf = 0; if (document.visibilityState !== 'hidden') raf = requestAnimationFrame(vong); };
  co(); an(); window.addEventListener('resize', co); document.addEventListener('visibilitychange', an); return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', co); document.removeEventListener('visibilitychange', an); };
}
