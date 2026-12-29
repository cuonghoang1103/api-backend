'use client';
/**
 * Bọc kết quả AI (kiểm tra ngữ pháp, chấm bài viết, dịch). Người học sửa chữ sau khi có kết quả thì kết quả đó là của bản
 * TRƯỚC: ghi rõ và làm mờ, để không ai tưởng điểm và lỗi cũ là của câu mới (KETQUACU2912).
 */
import { History } from 'lucide-react';

export function KetQuaCu({ cu, chu, children }: { cu: boolean; chu: string; children: React.ReactNode }) {
  return (
    <div>
      {cu && (
        <p role="status" className="mb-3 flex items-start gap-2 rounded-xl bg-ao-cam/10 p-3 text-sm text-ao-cam ring-1 ring-ao-cam/30">
          <History size={18} className="mt-0.5 shrink-0" aria-hidden /> <span>{chu}</span>
        </p>
      )}
      <div className={cu ? 'opacity-60' : undefined}>{children}</div>
    </div>
  );
}
