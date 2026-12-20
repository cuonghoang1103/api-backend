'use client';

import AnhDaiDienTin from './AnhDaiDienTin';

/** "Đang soạn tin…" kiểu Messenger: ảnh người kia + bong bóng ba chấm nhún. */
export default function TypingIndicator({ ten, anh }: { ten?: string; anh?: string | null } = {}) {
  return (
    <div className="mt-2 flex items-end gap-2" role="status" aria-label={ten ? `${ten} đang soạn tin` : 'Đang soạn tin'}>
      <span className="w-7 shrink-0">{ten !== undefined && <AnhDaiDienTin src={anh} ten={ten} size={28} />}</span>
      <div className="ms-in flex h-9 items-center gap-1 rounded-[18px] px-3.5">
        {[0, 160, 320].map((d) => (
          <span key={d} className="ms-cham h-2 w-2 rounded-full bg-[var(--ms-muted)]" style={{ animationDelay: `${d}ms` }} />
        ))}
      </div>
    </div>
  );
}
