'use client';

import { useId } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import type { RoadmapListItemT } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { roadmapIcon } from '../icons';
import { tinhPhanTram, type BoChuDanhSachV2 } from './chuDanhSachV2';

export interface TheLoTrinhV2Props {
  r: RoadmapListItemT;
  c: BoChuDanhSachV2;
}

export function TheLoTrinhV2({ r, c }: TheLoTrinhV2Props) {
  const uid = useId();
  const titleId = `${uid}-ten`;
  const progId = `${uid}-td`;

  const Icon = roadmapIcon(r.icon);
  const daXong = r.nodeCount > 0 && r.doneCount >= r.nodeCount;
  const dangHoc = r.nodeCount > 0 && r.doneCount > 0 && r.doneCount < r.nodeCount;
  const pct = tinhPhanTram(r.doneCount, r.nodeCount);

  const metaNgan = c.theMetaNgan(r.stageCount, r.nodeCount, r.linkedCount);
  const metaDayDu = c.theMetaDayDu(r.stageCount, r.nodeCount, r.linkedCount);
  const nhanTienDoSr = daXong ? c.daXong : dangHoc ? c.tienDoTheSr(pct) : null;

  return (
    <li className="min-w-0">
      <Link
        href={`/roadmap/${r.slug}`}
        aria-labelledby={nhanTienDoSr ? `${titleId} ${progId}` : titleId}
        className="group ct-anim ct-focus grid h-full min-h-16 grid-cols-[36px_minmax(0,1fr)] content-center items-start gap-x-3 gap-y-1 rounded-ct-lg border border-ct-border bg-ct-surface px-3.5 py-3 transition-[border-color,box-shadow] duration-[120ms] ease-ct hover:border-ct-border-strong hover:shadow-ct-1 sm:flex sm:min-h-0 sm:flex-col sm:items-stretch sm:gap-0 sm:p-4"
      >
        <div className="contents sm:flex sm:items-center sm:gap-3">
          <span
            aria-hidden="true"
            className="row-span-2 flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-ct-md bg-ct-accent-soft text-ct-accent-text sm:row-span-1 sm:h-10 sm:w-10"
          >
            <Icon size={20} />
          </span>

          <h3
            id={titleId}
            className="ct-anim col-start-2 min-w-0 flex-1 line-clamp-2 font-ct-heading text-ct-h4 font-semibold text-ct-text transition-colors duration-[120ms] group-hover:text-ct-accent-text"
          >
            {r.title}
          </h3>
        </div>

        {nhanTienDoSr ? (
          <span id={progId} className="sr-only">
            , {nhanTienDoSr}
          </span>
        ) : null}

        {r.description ? (
          <p className="mt-2.5 hidden text-ct-sm text-ct-text-2 sm:line-clamp-2">
            {r.description}
          </p>
        ) : null}

        <div className="col-start-2 min-w-0 sm:mt-auto sm:pt-3">
          <p
            title={metaDayDu}
            className="overflow-hidden text-ellipsis whitespace-nowrap text-ct-xs tabular-nums text-ct-text-3"
          >
            {metaNgan}
          </p>

          {dangHoc ? (
            <div aria-hidden="true" className="mt-2 flex items-center gap-2">
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ct-surface-3">
                <span
                  className="block h-full rounded-full bg-ct-accent"
                  style={{ width: `${pct}%` }}
                />
              </span>
              <span className="shrink-0 text-ct-caption tabular-nums text-ct-accent-text">
                {pct}%
              </span>
            </div>
          ) : daXong ? (
            <div aria-hidden="true" className="mt-2">
              <Badge tone="success">
                <Check size={12} className="shrink-0" />
                <span>{c.daXong}</span>
              </Badge>
            </div>
          ) : null}
        </div>
      </Link>
    </li>
  );
}

export interface MucDangHocLoTrinhV2Props {
  r: RoadmapListItemT;
  c: BoChuDanhSachV2;
  laChinh: boolean;
}

/** Item in the "In progress" / "Đang học" list (up to 3 items; first carries the page's sole primary CTA). */
export function MucDangHocLoTrinhV2({ r, c, laChinh }: MucDangHocLoTrinhV2Props) {
  const Icon = roadmapIcon(r.icon);
  const pct = tinhPhanTram(r.doneCount, r.nodeCount);

  return (
    <li className="ct-anim relative flex min-w-0 items-center justify-between gap-3 rounded-ct-lg border border-ct-border bg-ct-surface p-3.5 transition-[border-color,box-shadow] duration-[120ms] ease-ct hover:border-ct-border-strong hover:shadow-ct-1 sm:p-4">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-ct-md bg-ct-accent-soft text-ct-accent-text"
        >
          <Icon size={20} />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate font-ct-heading text-ct-body font-semibold text-ct-text">
            {r.title}
          </h3>

          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-label={c.tienDoThanhAria(r.title, pct)}
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ct-surface-3"
          >
            <div className="h-full rounded-full bg-ct-accent" style={{ width: `${pct}%` }} />
          </div>

          <p className="mt-1.5 text-ct-xs tabular-nums text-ct-text-2">
            {c.tienDoDangHoc(r.doneCount, r.nodeCount, pct)}
          </p>
        </div>
      </div>

      <Button
        variant={laChinh ? 'primary' : 'secondary'}
        size="sm"
        href={`/roadmap/${r.slug}`}
        aria-label={c.hocTiepAria(r.title)}
        className="shrink-0 after:absolute after:inset-0 max-lg:min-h-10"
      >
        {c.hocTiep}
      </Button>
    </li>
  );
}

export default TheLoTrinhV2;
