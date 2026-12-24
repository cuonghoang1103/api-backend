'use client';

/**
 * Tóm tắt gọn lịch sử nộp của MỘT đề (tab "Lượt nộp" trên trang bài, 07/12/2026):
 * số lượt · số lượt đạt · lượt đạt nhanh nhất · lần đạt đầu — kiểu LeetCode. Chỉ đọc mảng lượt nộp
 * sẵn có (`GET /exercises/:id/submissions`), không gọi gì thêm. Thời gian = `ms` máy chấm trả
 * (đo trong trình duyệt lúc Nộp); lượt cũ không có ⇒ "—".
 */
import Link from 'next/link';
import { CheckCircle2, ListChecks, Timer } from 'lucide-react';
import type { CodeSubmission } from '@/types/code-lab';
import { TEN_NGON, nhanhNhatTheoNgon } from './luotNop';
import { useDich } from '@/lib/useDich';
import { vung } from '@/lib/dich';

export function dinhDangMs(ms: number | null | undefined): string {
  if (ms == null) return '—';
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(ms < 10_000 ? 2 : 1)} s`;
}

/**
 * `daNgon` (21/12/2026, mục 66): đề đa ngôn ngữ ⇒ "nhanh nhất" tách theo ngôn ngữ — JS/Python đo trong trình duyệt của
 * người học, Java đo ở máy chấm máy chủ, gộp chung một con số là so hai môi trường khác nhau.
 */
export function TomTatLuotNop({ luot, phongVan = false, daNgon = false }: { luot: CodeSubmission[]; phongVan?: boolean; daNgon?: boolean }) {
  const tr = useDich();
  if (!luot.length) return null;
  const dat = luot.filter((s) => s.accepted);
  const nhanh = dat.filter((s) => s.ms != null).reduce<CodeSubmission | null>((m, s) => (m == null || (s.ms ?? 0) < (m.ms ?? 0) ? s : m), null);
  const theoNgon = daNgon ? nhanhNhatTheoNgon(luot) : [];
  const dauTien = dat.length ? dat.reduce((a, b) => (a.createdAt < b.createdAt ? a : b)) : null;
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
      <span className="inline-flex items-center gap-1.5"><ListChecks size={14} /> <b className="tabular-nums" style={{ color: 'var(--text-primary)' }}>{luot.length}</b> {tr('lượt', 'submissions')}</span>
      <span className="inline-flex items-center gap-1.5" style={{ color: dat.length ? '#16a34a' : undefined }}>
        <CheckCircle2 size={14} /> <b className="tabular-nums">{dat.length}</b> {tr('đạt', 'passed')}
        {luot.length > 0 && <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>({Math.round((dat.length * 100) / luot.length)}%)</span>}
      </span>
      {daNgon && theoNgon.length > 0 && (
        <span className="inline-flex flex-wrap items-center gap-1.5" title={tr('Lượt đạt có thời gian chấm ngắn nhất, TÁCH theo ngôn ngữ: JavaScript/Python đo trong trình duyệt của bạn, Java đo ở máy chấm máy chủ — không so trực tiếp được với nhau', "The accepted submission with the shortest grading time, SEPARATE for each language: JavaScript and Python are measured in your browser, Java on the grading server, so they can't be compared directly")}>
          <Timer size={14} /> {tr('Nhanh nhất', 'Fastest')}
          {theoNgon.map(({ ngon, luot: s }) => (
            <span key={ngon} className="tabular-nums">{TEN_NGON[ngon]} <b style={{ color: 'var(--text-primary)' }}>{dinhDangMs(s.ms)}</b></span>
          ))}
        </span>
      )}
      {!daNgon && nhanh && (
        <span className="inline-flex items-center gap-1.5" title={tr('Lượt đạt có thời gian chấm ngắn nhất', 'The accepted submission with the shortest grading time')}>
          <Timer size={14} /> {tr('Nhanh nhất', 'Fastest')} <b className="tabular-nums" style={{ color: 'var(--text-primary)' }}>{dinhDangMs(nhanh.ms)}</b>
        </span>
      )}
      {dauTien && (
        <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
          {tr('Đạt lần đầu', 'First passed')} {new Date(dauTien.createdAt).toLocaleDateString(vung())}
        </span>
      )}
      {phongVan && <Link href="/code-lab/phong-van" className="ml-auto text-[12px] underline" style={{ color: 'var(--text-muted)' }}>{tr('Luyện phỏng vấn →', 'Interview practice →')}</Link>}
    </div>
  );
}
