'use client';
/** Cửa nạp máy diễn mới, sau cờ tắt mặc định (co.ts). Tắt thì `useLopMoi` trả null, không tải gì, nơi gọi vẽ như cũ. */
import { Component, useSyncExternalStore, type ReactNode } from 'react';
import { datDaiViec } from '../dieuKhienRobot';
import { baoHong, docCo, ngheCo } from './co';

type LopMoi = typeof import('./ThanMoi') & typeof import('./anhXa') & typeof import('./DangMoi'); let lopMoi: LopMoi | null = null; let dangTai = false; const choLop = new Set<() => void>();
const taiLop = () => { if (lopMoi || dangTai) return; dangTai = true; Promise.all([import('./ThanMoi'), import('./anhXa'), import('./DangMoi')]).then(([a, b, c]) => { lopMoi = { ...a, ...b, ...c }; datDaiViec(b.DAI_MOI); choLop.forEach((f) => f()); }).catch(baoHong); };
const ngheLop = (f: () => void) => { const bo = ngheCo(f); choLop.add(f); if (docCo()) taiLop(); return () => { bo(); choLop.delete(f); }; };
export const useLopMoi = (): LopMoi | null => useSyncExternalStore(ngheLop, () => (docCo() ? lopMoi : null), () => null);
/** Lớp mới lỗi khi vẽ thì cả trang về bản cũ, không để trống chỗ robot. */
export class ChanLoi extends Component<{ children: ReactNode }, { hong: boolean }> { state = { hong: false }; static getDerivedStateFromError() { return { hong: true }; } componentDidCatch(e: unknown) { baoHong(e); } render() { return this.state.hong ? null : this.props.children; } }
