'use client';

/**
 * Dấu "DONE" trên thẻ khoá, hai màu (30/11/2026) — trạng thái LÀM khoá, CHỈ admin thấy (WEB-27, `useSoDone`):
 * - xanh: khoá xong 100% (slide · bài giảng · video giọng mới · Code Lab · quiz chương · đề) — kiểu "Verified by CuongThai".
 * - đỏ: mọi bài đã có video giọng mới + slide, còn bổ sung bài tập / đề thi.
 * Nền tối mờ để nổi trên ảnh bìa. Nguồn: `lib/khoaDu100.ts`.
 */
import { BadgeCheck } from 'lucide-react';
import { useSoDone } from '@/hooks/useSoDone';
import { Badge } from './Badge';

const MAU = {
  xanh: {
    color: '#34d399',
    background: 'rgba(6, 24, 18, 0.72)',
    border: '1px solid rgba(52, 211, 153, 0.6)',
    tip: 'Khoá đã hoàn thiện 100%: đủ slide, bài giảng, video giọng mới, Code Lab, quiz từng chương và đề thi',
    aria: 'Khoá đã hoàn thiện 100%',
  },
  do: {
    color: '#f87171',
    background: 'rgba(28, 8, 8, 0.72)',
    border: '1px solid rgba(248, 113, 113, 0.6)',
    tip: 'Đủ video bài giảng (giọng mới) và slide cho mọi bài — bài tập / đề thi đang bổ sung',
    aria: 'Khoá đã đủ video bài giảng',
  },
} as const;

export default function HuyHieuDu100({
  slug,
  bien = 'anh',
  className = '',
}: {
  slug: string | null | undefined;
  bien?: 'anh' | 'phang';
  className?: string;
}) {
  const k = useSoDone()(slug);
  if (!k) return null;
  const m = MAU[k.mau];
  const tip = `${m.tip} — kiểm ngày ${k.ngay}${k.ghiChu ? ` · ${k.ghiChu}` : ''}`;
  if (bien === 'phang') {
    // CT Design v1 (chỉ thẻ v2 dùng 'phang'): trông như huy hiệu TRẠNG THÁI, không như báo lỗi — chữ trung tính, màu
    // chỉ nằm ở chấm tròn (đỏ = đủ video + slide, xanh = xong 100%), giải thích ở tooltip + aria-label.
    return (
      <Badge tone="neutral" title={tip} aria-label={`${m.aria}. ${tip}`} className={className}>
        <span
          aria-hidden
          className={`h-2 w-2 shrink-0 rounded-full ${k.mau === 'xanh' ? 'bg-ct-success' : 'bg-ct-danger'}`}
        />
        Done
      </Badge>
    );
  }
  return (
    <span
      title={tip}
      aria-label={m.aria}
      className={`inline-flex items-center gap-1 rounded-full font-semibold uppercase backdrop-blur-sm ${className}`}
      style={{
        color: m.color,
        background: m.background,
        border: m.border,
        fontSize: 10.5,
        letterSpacing: 0.5,
        padding: '3px 9px',
        lineHeight: 1.1,
      }}
    >
      <BadgeCheck size={13} strokeWidth={2.4} aria-hidden />
      Done
    </span>
  );
}
