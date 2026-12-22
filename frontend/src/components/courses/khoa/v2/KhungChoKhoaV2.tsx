import { BookX } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { CHU_KHOA } from '@/components/courses/chuong-trinh/chuKhoa';
import { CHU_KHOA_V2 } from './chuKhoaV2';

/** Khung chờ cho /courses/[slug] — thuần JSX (không hook) để dùng chung ở cả Server Component loading.tsx và Client. */
export function KhungChoKhoaV2() {
  return (
    <div
      aria-busy="true"
      aria-label={CHU_KHOA_V2.vi.dangTaiKhoa}
      className="min-h-screen bg-ct-canvas pb-24 pt-20 text-ct-text sm:pt-24 lg:pb-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-12">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <div className="h-4 w-36 rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-6 h-4 w-44 rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-3 h-10 w-2/3 rounded-ct-sm bg-ct-surface-2" />
            <div className="mt-4 h-5 w-full max-w-[56ch] rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-2 h-5 w-4/5 max-w-[46ch] rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-4 h-4 w-64 max-w-full rounded-ct-xs bg-ct-surface-2" />
          </div>

          <div className="mt-8 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:mt-0">
            <div className="h-[320px] rounded-ct-lg border border-ct-border bg-ct-surface-2 lg:h-[520px]" />
          </div>

          <div className="mt-12 min-w-0 space-y-4 lg:col-start-1 lg:row-start-2">
            <div className="h-6 w-48 rounded-ct-xs bg-ct-surface-2" />
            <div className="grid gap-3 pt-1 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-5 w-full rounded-ct-xs bg-ct-surface-2" />
              ))}
            </div>
            <div className="pt-8">
              <div className="h-6 w-52 rounded-ct-xs bg-ct-surface-2" />
              <div className="mt-5 divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex h-14 items-center gap-3 px-4">
                    <div className="h-7 w-7 shrink-0 rounded-ct-xs bg-ct-surface-2" />
                    <div className="h-4 w-3/5 rounded-ct-xs bg-ct-surface-2" />
                    <div className="ml-auto h-3.5 w-16 rounded-ct-xs bg-ct-surface-2" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function KhongThayKhoaV2({ en = false, loiTai = false }: { en?: boolean; loiTai?: boolean }) {
  const t = CHU_KHOA[en ? 'en' : 'vi'];
  const k = CHU_KHOA_V2[en ? 'en' : 'vi'];
  return (
    <div className="min-h-screen bg-ct-canvas pb-20 pt-20 text-ct-text sm:pt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <EmptyState
          icon={<BookX />}
          title={loiTai ? t.loiTai : t.khongThay}
          description={loiTai ? k.loiTaiMoTa : k.khongThayMoTa}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              {loiTai && <Button size="md" onClick={() => window.location.reload()}>{t.thuLai}</Button>}
              <Button variant="secondary" size="md" href="/courses">{t.veCourses}</Button>
            </div>
          }
          className="mt-4 rounded-ct-lg border border-ct-border bg-ct-surface"
        />
      </div>
    </div>
  );
}
