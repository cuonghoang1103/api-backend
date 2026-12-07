/**
 * Tóm tắt gọn lịch sử nộp của MỘT đề (tab "Lượt nộp" trên trang bài, 07/12/2026):
 * số lượt · số lượt đạt · lượt đạt nhanh nhất · lần đạt đầu — kiểu LeetCode. Chỉ đọc mảng lượt nộp
 * sẵn có (`GET /exercises/:id/submissions`), không gọi gì thêm. Thời gian = `ms` máy chấm trả
 * (đo trong trình duyệt lúc Nộp); lượt cũ không có ⇒ "—".
 */
import Link from 'next/link';
import { CheckCircle2, ListChecks, Timer } from 'lucide-react';
import type { CodeSubmission } from '@/types/code-lab';

export function dinhDangMs(ms: number | null | undefined): string {
  if (ms == null) return '—';
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(ms < 10_000 ? 2 : 1)} s`;
}

export function TomTatLuotNop({ luot, phongVan = false }: { luot: CodeSubmission[]; phongVan?: boolean }) {
  if (!luot.length) return null;
  const dat = luot.filter((s) => s.accepted);
  const nhanh = dat.filter((s) => s.ms != null).reduce<CodeSubmission | null>((m, s) => (m == null || (s.ms ?? 0) < (m.ms ?? 0) ? s : m), null);
  const dauTien = dat.length ? dat.reduce((a, b) => (a.createdAt < b.createdAt ? a : b)) : null;
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
      <span className="inline-flex items-center gap-1.5"><ListChecks size={14} /> <b className="tabular-nums" style={{ color: 'var(--text-primary)' }}>{luot.length}</b> lượt</span>
      <span className="inline-flex items-center gap-1.5" style={{ color: dat.length ? '#16a34a' : undefined }}>
        <CheckCircle2 size={14} /> <b className="tabular-nums">{dat.length}</b> đạt
        {luot.length > 0 && <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>({Math.round((dat.length * 100) / luot.length)}%)</span>}
      </span>
      {nhanh && (
        <span className="inline-flex items-center gap-1.5" title="Lượt đạt có thời gian chấm ngắn nhất">
          <Timer size={14} /> Nhanh nhất <b className="tabular-nums" style={{ color: 'var(--text-primary)' }}>{dinhDangMs(nhanh.ms)}</b>
        </span>
      )}
      {dauTien && (
        <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
          Đạt lần đầu {new Date(dauTien.createdAt).toLocaleDateString('vi-VN')}
        </span>
      )}
      {phongVan && <Link href="/code-lab/phong-van" className="ml-auto text-[12px] underline" style={{ color: 'var(--text-muted)' }}>Luyện phỏng vấn →</Link>}
    </div>
  );
}
