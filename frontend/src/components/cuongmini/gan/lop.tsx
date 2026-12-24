'use client';
/** Cửa nạp máy diễn mới, sau cờ tắt mặc định (co.ts). Tắt thì `useLopMoi` trả null, không tải gì, nơi gọi vẽ như cũ. */
import { Component, useSyncExternalStore, type ReactNode } from 'react';
import { datDaiViec } from '../dieuKhienRobot';
import { khiNgungCuon } from '../giacQuan';
import { baoHong, docCo, ngheCo } from './co';

/** Trang tải xong rồi còn đợi thêm chừng này (ms) mới bắt đầu tìm lúc rảnh. */
export const DOI_YEN = 1200;
/**
 * Máy diễn không được giành phần với lần mở trang: đợi trang tải xong, thêm một nhịp, trình duyệt báo rảnh, và không đang cuộn. Trước lúc đó robot cũ vẫn đứng đó, bấm vẫn được.
 * Người bật tiết kiệm dữ liệu thì ở lại bản cũ.
 */
function khiTrangYen(f: () => void): void {
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return; const ranh = () => { if (document.hidden) { document.addEventListener('visibilitychange', ranh, { once: true }); return; } const chay = () => khiNgungCuon(khiTrangYen, f); if (window.requestIdleCallback) window.requestIdleCallback(chay, { timeout: 5000 }); else window.setTimeout(chay, 300); };
  const xong = () => { window.setTimeout(ranh, DOI_YEN); }; if (document.readyState === 'complete') xong(); else window.addEventListener('load', xong, { once: true });
}

type LopMoi = typeof import('./ThanMoi') & typeof import('./anhXa') & typeof import('./DangMoi'); let lopMoi: LopMoi | null = null; let dangTai = false; let daHen = false; const choLop = new Set<() => void>();
const taiLop = () => { if (lopMoi || dangTai) return; dangTai = true; Promise.all([import('./ThanMoi'), import('./anhXa'), import('./DangMoi')]).then(([a, b, c]) => { lopMoi = { ...a, ...b, ...c }; datDaiViec(b.DAI_MOI); choLop.forEach((f) => f()); }).catch(baoHong); };
const ngheLop = (f: () => void) => { const bo = ngheCo(f); choLop.add(f); if (docCo() && !daHen) { daHen = true; khiTrangYen(taiLop); } return () => { bo(); choLop.delete(f); }; };
export const useLopMoi = (): LopMoi | null => useSyncExternalStore(ngheLop, () => (docCo() ? lopMoi : null), () => null);
/** Lớp mới lỗi khi vẽ thì cả trang về bản cũ, không để trống chỗ robot. */
export class ChanLoi extends Component<{ children: ReactNode }, { hong: boolean }> { state = { hong: false }; static getDerivedStateFromError() { return { hong: true }; } componentDidCatch(e: unknown) { baoHong(e); } render() { return this.state.hong ? null : this.props.children; } }
