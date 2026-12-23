import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface NhomLienKet { ten?: string; ds: Array<{ href: string; ten: string }> }

/**
 * "Tất cả đề của môn (N)" / "All subjects (N)" — mục lục đầy đủ ở cuối trang, đóng mặc định, ai cũng mở được (24/12/2026).
 * Trang chỉ bày một phần (chương đang mở, một học kỳ) nên người đọc lẫn máy tìm kiếm cần một chỗ thấy hết. Dùng <details>
 * thật: mở được cả khi chưa chạy JavaScript. ĐỪNG đổi thành khối ẩn chỉ dành cho máy đọc — Google coi đó là chữ/link ẩn.
 */
export default function TatCaLienKet({ tieuDe, nhom, className = '' }: { tieuDe: string; nhom: NhomLienKet[]; className?: string }) {
  if (!nhom.some((n) => n.ds.length)) return null;
  return (
    <details className={`group border-t pt-4 text-sm ${className}`} style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
      <summary className="flex min-h-[40px] cursor-pointer list-none items-center gap-1.5 [&::-webkit-details-marker]:hidden">
        <ChevronRight size={15} aria-hidden className="shrink-0 transition-transform group-open:rotate-90" style={{ color: 'var(--text-muted)' }} />
        {tieuDe}
      </summary>
      <div className="space-y-5 pb-2 pl-5 pt-3">
        {nhom.map((n, i) => n.ds.length > 0 && (
          <section key={n.ten ?? i}>
            {n.ten && <h3 className="mb-1.5 text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>{n.ten}</h3>}
            <ul className="gap-x-8 sm:columns-2">
              {n.ds.map((x) => (
                <li key={x.href} className="break-inside-avoid py-1 leading-snug">
                  <Link href={x.href} prefetch={false} className="underline-offset-2 hover:underline">{x.ten}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </details>
  );
}
