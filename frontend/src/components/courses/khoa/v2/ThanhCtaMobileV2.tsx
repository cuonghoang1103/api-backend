'use client';

import { useEffect, useState, type RefObject } from 'react';
import { Button } from '@/components/ui/Button';
import { useLopHtml } from '@/hooks/useLopHtml';
import { cn } from '@/lib/utils';
import v2s from './v2.module.css';

export interface ThanhCtaMobileV2Props {
  nutChinhRef: RefObject<HTMLButtonElement | null>;
  dongChinh: string;
  tenKhoa: string;
  nhanNut: string;
  dangXuLy: boolean;
  onBam: () => void;
}

export function ThanhCtaMobileV2({
  nutChinhRef,
  dongChinh,
  tenKhoa,
  nhanNut,
  dangXuLy,
  onBam,
}: ThanhCtaMobileV2Props) {
  const [hien, setHien] = useState(false);
  useLopHtml('co-thanh-cta', hien);

  useEffect(() => {
    const el = nutChinhRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setHien(!entry.isIntersecting);
      },
      { threshold: 0 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [nutChinhRef]);

  return (
    <div
      aria-hidden={!hien || undefined}
      className={cn(
        v2s.thanhCta,
        'fixed inset-x-0 z-[55] border-t border-ct-border bg-ct-surface px-4 py-3 lg:hidden',
        hien
          ? cn(v2s.thanhCtaHien, 'translate-y-0 opacity-100')
          : 'pointer-events-none translate-y-full opacity-0',
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-ct-sm font-semibold tabular-nums text-ct-text">{dongChinh}</p>
          <p className="truncate text-ct-xs text-ct-text-3">{tenKhoa}</p>
        </div>
        <Button
          variant="primary"
          size="md"
          tabIndex={hien ? undefined : -1}
          loading={dangXuLy}
          onClick={onBam}
        >
          {nhanNut}
        </Button>
      </div>
    </div>
  );
}
