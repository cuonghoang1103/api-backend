import { KhungChoKhoaV2 } from '@/components/courses/khoa/v2/KhungChoKhoaV2';
import v from '@/components/courses/khoa/v2/v2.module.css';

export default function Loading() {
  return (
    <>
      <div className={v.chiV1}>
        <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-2 border-neon-violet border-t-transparent rounded-full animate-spin" />
            <p className="text-text-muted text-sm">Đang tải khóa học…</p>
          </div>
        </div>
      </div>
      <div className={v.chiV2}>
        <KhungChoKhoaV2 />
      </div>
    </>
  );
}
