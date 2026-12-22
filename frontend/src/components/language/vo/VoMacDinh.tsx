'use client';

import { useMemo, type ReactNode } from 'react';
import { VoMacDinhCtx } from '@/lib/useVoGiaoDien';
import type { KhoaVo, Vo } from '@/lib/voGiaoDien';

/** Đưa mặc định chung (đọc ở máy chủ) xuống `useVoGiaoDien`. */
export function VoMacDinh({ khoa, vo, children }: { khoa: KhoaVo; vo: Vo; children: ReactNode }) {
  const v = useMemo(() => ({ khoa, vo }), [khoa, vo]);
  return <VoMacDinhCtx.Provider value={v}>{children}</VoMacDinhCtx.Provider>;
}
