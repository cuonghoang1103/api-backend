import { BookOpen, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { CHU_HOC_V2 } from './chuHocV2';

export function KhungChoHocV2({ en = false }: { en?: boolean }) {
  const h = CHU_HOC_V2[en ? 'en' : 'vi'];
  return (
    <div
      aria-busy="true"
      aria-label={h.dangTaiBaiHoc}
      className="min-h-screen bg-ct-canvas pt-16 text-ct-text"
    >
      {/* 56px top bar skeleton */}
      <div className="h-14 border-b border-ct-border bg-ct-surface px-4">
        <div className="mx-auto flex h-full items-center gap-3">
          <div className="h-6 w-6 shrink-0 rounded-ct-xs bg-ct-surface-2" />
          <div className="h-4 w-48 max-w-[45vw] rounded-ct-xs bg-ct-surface-2" />
          <div className="hidden h-2 w-24 rounded-full bg-ct-surface-2 sm:block" />
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden h-8 w-24 rounded-ct-md bg-ct-surface-2 sm:block" />
            <div className="h-8 w-8 rounded-ct-md bg-ct-surface-2" />
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Desktop sidebar skeleton */}
        <div className="hidden w-[300px] shrink-0 border-r border-ct-border bg-ct-surface lg:block">
          <div className="px-4 pb-3 pt-4">
            <div className="h-4 w-36 rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-2 h-3 w-28 rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-2.5 h-1 w-full rounded-full bg-ct-surface-2" />
          </div>
          <div className="mx-3 mb-3 h-10 rounded-ct-md bg-ct-surface-2" />
          <div className="divide-y divide-ct-border border-t border-ct-border">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3.5">
                <div className="h-6 w-6 shrink-0 rounded-ct-xs bg-ct-surface-2" />
                <div className="h-4 flex-1 rounded-ct-xs bg-ct-surface-2" />
                <div className="h-3.5 w-8 shrink-0 rounded-ct-xs bg-ct-surface-2" />
              </div>
            ))}
          </div>
        </div>

        {/* Reading column skeleton */}
        <div className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[784px] px-4 pb-28 pt-6 sm:px-8 lg:pb-16 lg:pt-10">
            <div className="h-3.5 w-40 rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-3 h-8 w-3/4 rounded-ct-sm bg-ct-surface-2" />
            <div className="mt-3 h-4 w-52 max-w-full rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-6 aspect-video w-full rounded-ct-lg bg-ct-surface-2" />
            <div className="mt-8 space-y-3">
              <div className="h-4 w-full rounded-ct-xs bg-ct-surface-2" />
              <div className="h-4 w-11/12 rounded-ct-xs bg-ct-surface-2" />
              <div className="h-4 w-full rounded-ct-xs bg-ct-surface-2" />
              <div className="h-4 w-5/6 rounded-ct-xs bg-ct-surface-2" />
              <div className="h-4 w-2/3 rounded-ct-xs bg-ct-surface-2" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LoiHocV2({
  kieu,
  slug,
  en = false,
  onThuLai,
}: {
  kieu: 'NOT_FOUND' | 'NETWORK';
  slug: string;
  en?: boolean;
  onThuLai?: () => void;
}) {
  const h = CHU_HOC_V2[en ? 'en' : 'vi'];

  return (
    <div className="min-h-screen bg-ct-canvas px-4 pb-20 pt-24 text-ct-text sm:pt-28">
      <div className="mx-auto max-w-[560px]">
        {kieu === 'NOT_FOUND' ? (
          <EmptyState
            icon={<BookOpen />}
            title={h.khongThayKhoa}
            description={h.khongThayKhoaMoTa(slug)}
            action={
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button variant="secondary" size="md" href="/courses">
                  {h.veDanhSachKhoa}
                </Button>
                <Button variant="ghost" size="md" href="/academy">
                  {h.veAcademy}
                </Button>
              </div>
            }
            className="rounded-ct-lg border border-ct-border bg-ct-surface"
          />
        ) : (
          <EmptyState
            icon={<WifiOff />}
            title={h.matKetNoi}
            description={h.matKetNoiMoTa}
            action={
              <Button variant="primary" size="md" onClick={onThuLai}>
                {h.thuLai}
              </Button>
            }
            className="rounded-ct-lg border border-ct-border bg-ct-surface"
          />
        )}
      </div>
    </div>
  );
}
