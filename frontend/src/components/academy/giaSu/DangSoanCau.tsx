'use client';

/** Bong bóng trả lời chưa có chữ: đang soạn, hoặc đang xếp hàng sau câu trước (kèm nút huỷ). Dùng chung cho gia sư và Phòng thi. */
import { Loader2, X } from 'lucide-react';
import { CHU_GIA_SU, useNgonNguGiaSu } from './chuGiaSu';

export default function DangSoanCau({ cho, onHuy, ngon, dangSoan, mauNhan = '#8b5cf6' }: {
  cho?: boolean;
  onHuy?: () => void;
  /** Phòng thi có nút đổi tiếng riêng; nơi khác để trống thì theo ngôn ngữ trang. */
  ngon?: 'vi' | 'en';
  /** Chữ khi đang soạn, nếu nơi dùng có câu riêng. */
  dangSoan?: string;
  mauNhan?: string;
}) {
  const trang = useNgonNguGiaSu();
  const c = CHU_GIA_SU[ngon ?? trang];
  return (
    <span className="inline-flex flex-wrap items-center gap-2" role="status">
      <span className="inline-flex items-center gap-2 opacity-75"><Loader2 size={14} className="animate-spin" /> {cho ? c.dangChoCauTruoc : dangSoan ?? c.dangSoan}</span>
      {cho && onHuy && (
        <button type="button" onClick={onHuy} className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold"
          style={{ borderColor: mauNhan, color: mauNhan, background: 'transparent', cursor: 'pointer' }}>
          <X size={12} /> {c.huyCauHoi}
        </button>
      )}
    </span>
  );
}
