'use client';

import { Badge } from '@/components/ui/Badge';
import type { BoChuSoDoV2 } from './chuSoDoV2';

export interface TheMonSoDoV2Props {
  code: string;
  name: string;
  hasCourse: boolean;
  isProj: boolean;
  t: BoChuSoDoV2;
  onSelect: (code: string, trigger: HTMLButtonElement) => void;
}

export function TheMonSoDoV2({
  code,
  name,
  hasCourse,
  isProj,
  t,
  onSelect,
}: TheMonSoDoV2Props) {
  return (
    <button
      type="button"
      onClick={(e) => onSelect(code, e.currentTarget)}
      className="ct-anim ct-focus flex min-h-12 flex-col justify-between rounded-ct-md border border-ct-border bg-ct-surface p-3 text-left transition-colors duration-[120ms] hover:border-ct-border-strong hover:bg-ct-surface-2 focus:outline-none"
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="text-ct-xs font-semibold tabular-nums text-ct-text-3">{code}</span>
        {isProj ? (
          <Badge tone="accent">{t.duAnOjt}</Badge>
        ) : hasCourse ? (
          <Badge tone="success">{t.coBai}</Badge>
        ) : (
          <span className="text-ct-xs text-ct-text-3">{t.moiCoKhung}</span>
        )}
      </div>
      <p className="mt-1.5 line-clamp-2 text-ct-sm text-ct-text">{name}</p>
    </button>
  );
}
