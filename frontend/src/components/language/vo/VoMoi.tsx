'use client';

/**
 * Khung chờ + đường lùi TỰ ĐỘNG của giao diện mới (dùng cho cả ba khoá, 22/12/2026).
 *  - Phần mới nạp chậm: trong lúc chờ hiện biển mờ "Đang mở…", không để trang trống.
 *  - Nạp lỗi (rớt mạng, web vừa cập nhật nên gói cũ mất) hoặc quá 12 giây: về giao diện cũ trong lần mở này, kèm một dòng báo.
 *    Lựa chọn đã nhớ của người học không bị đổi: tải lại trang là thử giao diện mới lần nữa.
 *
 * Cách dùng ở trang khoá:
 *   const KhungCho = khungCho('nhat');
 *   const GaTongQuan = dynamic(() => import('./ga/GaTongQuan'), { loading: KhungCho });
 *   <GiuVoMoi khoa="nhat">…</GiuVoMoi> bọc quanh phần nạp chậm;  <BaoLuiVo khoa="nhat" /> đặt trên cùng trang.
 */
import { Component, useEffect, type ReactNode } from 'react';
import { luiTamVo, thuLaiVo, useLuiVo } from '@/lib/useVoGiaoDien';
import { tenPhongCach, type KhoaVo } from '@/lib/voGiaoDien';
import s from './voMoi.module.css';
import { useChu } from '@/app/language/chu/chung';
import { CHU_TU_VUNG } from '@/app/language/chu/tuVung';

export const CHO_TOI_DA_MS = 12_000;

export function KhungChoVo({ khoa, thap }: { khoa?: KhoaVo; /** Phần nhỏ trong bài (một bài tập), không phải cả trang. */ thap?: boolean }) {
  const tx = useChu(CHU_TU_VUNG);
  useEffect(() => {
    if (!khoa) return;
    const t = setTimeout(() => luiTamVo(khoa, 'cham'), CHO_TOI_DA_MS);
    return () => clearTimeout(t);
  }, [khoa]);
  return (
    <div className={s.cho} data-thap={thap || undefined} role="status" aria-busy="true">
      <div className={s.bien} aria-hidden><i /><i /><i /></div>
      <p>{tx.dangMo}</p>
    </div>
  );
}
/** Đưa thẳng vào `loading` của next/dynamic. */
export function khungCho(khoa: KhoaVo, thap = false) {
  const Cho = () => <KhungChoVo khoa={khoa} thap={thap} />;
  return Cho;
}

/** Phần mới ném lỗi (nạp hỏng hoặc vẽ hỏng) ⇒ về giao diện cũ thay vì màn báo lỗi của cả trang. */
export class GiuVoMoi extends Component<{ khoa: KhoaVo; children: ReactNode }, { hong: boolean }> {
  state = { hong: false };
  static getDerivedStateFromError() { return { hong: true }; }
  componentDidCatch(e: unknown) { console.error('[phong cách học] không mở được, về Cổ điển:', e); luiTamVo(this.props.khoa, 'loi'); }
  render() { return this.state.hong ? <KhungChoVo /> : this.props.children; }
}

/** Dòng báo khi vừa tự về giao diện cũ. */
export function BaoLuiVo({ khoa }: { khoa: KhoaVo }) {
  const tx = useChu(CHU_TU_VUNG);
  const lyDo = useLuiVo(khoa);
  if (!lyDo) return null;
  const ten = tenPhongCach(khoa, 'moi');
  return (
    <p className={s.bao} role="status">
      <span>{tx.veCoDien(lyDo === 'cham' ? tx.moQuaLau(ten) : tx.chuaMoDuoc(ten))}</span>
      <button type="button" onClick={() => thuLaiVo(khoa)}>{tx.thuLaiVo(ten)}</button>
    </p>
  );
}
