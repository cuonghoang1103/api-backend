import s from '@/components/courses/chuong-trinh/chuongTrinh.module.css';
import v2s from '@/components/courses/chuong-trinh/v2/v2.module.css';

// Khung chờ của /courses — cùng bố cục với trang thật (hero + thẻ số liệu, thanh công cụ, thanh học kỳ + lưới thẻ)
// để lúc dữ liệu về không bị nhảy bố cục.
export default function Loading() {
  return (
    <>
    <div className={v2s.chiV1}>
    <div className={`${s.goc} min-h-screen pb-20 pt-20 sm:pt-24`} aria-busy="true">
      <div className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 sm:space-y-8 sm:px-6 lg:px-8">
        <div className={`${s.the} grid gap-6 rounded-3xl p-5 sm:p-8 lg:grid-cols-[1.35fr_0.85fr]`}>
          <div>
            <div className="shimmer-track h-8 w-44 rounded-full" />
            <div className="shimmer-track mt-5 h-11 w-[28rem] max-w-full" />
            <div className="shimmer-track mt-4 h-4 w-[34rem] max-w-full" />
            <div className="shimmer-track mt-2 h-4 w-[26rem] max-w-full" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className={`${s.theTrong} h-[92px] rounded-2xl`} />)}
          </div>
        </div>
        <div className="shimmer-track h-12 w-full rounded-2xl lg:w-[30rem]" />
        <div className="grid gap-6 lg:grid-cols-[288px_minmax(0,1fr)] lg:gap-8">
          <div className={`${s.the} hidden h-[480px] rounded-2xl lg:block`} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={`${s.the} overflow-hidden rounded-2xl`}>
                <div className="shimmer-track aspect-video w-full" />
                <div className="space-y-2 p-4">
                  <div className="shimmer-track h-5 w-24 rounded-full" />
                  <div className="shimmer-track h-5 w-3/4" />
                  <div className="shimmer-track h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </div>
    <div className={v2s.chiV2}>
      <div className="min-h-screen bg-ct-canvas pb-20 pt-20 text-ct-text sm:pt-24" aria-busy="true">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div>
            <div className="hidden h-4 w-36 rounded-ct-xs bg-ct-surface-2 sm:block" />
            <div className="mt-2 h-10 w-96 max-w-full rounded-ct-sm bg-ct-surface-2 sm:h-12" />
            <div className="mt-3 h-5 w-[38rem] max-w-full rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-2 h-5 w-[30rem] max-w-full rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-4 h-5 w-72 max-w-full rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-2 h-4 w-56 max-w-full rounded-ct-xs bg-ct-surface-2" />
            <div className="mt-4 h-5 w-64 max-w-full rounded-ct-xs bg-ct-surface-2" />
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:mt-8 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
            <div className="h-10 w-full rounded-ct-md bg-ct-surface-2 lg:w-80" />
            <div className="flex items-center gap-2">
              <div className="h-10 flex-1 rounded-ct-sm bg-ct-surface-2 lg:w-80 lg:flex-none" />
              <div className="h-10 w-32 rounded-ct-sm bg-ct-surface-2" />
            </div>
          </div>

          <div className="mt-8 lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10">
            <div className="hidden space-y-2 lg:block">
              <div className="mb-3 h-5 w-20 rounded-ct-xs bg-ct-surface-2" />
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-[34px] w-full rounded-ct-sm bg-ct-surface-2" />
              ))}
            </div>

            <div>
              <div className="mb-6 h-10 w-full rounded-ct-sm bg-ct-surface-2 lg:hidden" />
              <div className="h-4 w-28 rounded-ct-xs bg-ct-surface-2" />
              <div className="mt-2 h-7 w-56 rounded-ct-sm bg-ct-surface-2" />
              <div className="mt-6 h-6 w-48 rounded-ct-xs bg-ct-surface-2" />
              <div className="mt-4 divide-y divide-ct-border overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-[20px_96px_minmax(0,1fr)] items-center gap-3 px-3 py-2 sm:grid-cols-[24px_144px_minmax(0,1fr)_auto] sm:gap-4 sm:px-4 sm:py-1.5"
                  >
                    <div className="h-4 w-4 rounded-ct-xs bg-ct-surface-2" />
                    <div className="aspect-video w-full rounded-ct-sm bg-ct-surface-2" />
                    <div className="space-y-2">
                      <div className="h-4 w-3/5 rounded-ct-xs bg-ct-surface-2" />
                      <div className="hidden h-3.5 w-4/5 rounded-ct-xs bg-ct-surface-2 sm:block" />
                      <div className="h-3 w-2/5 rounded-ct-xs bg-ct-surface-2" />
                    </div>
                    <div className="hidden h-5.5 w-16 rounded-full bg-ct-surface-2 sm:block" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
