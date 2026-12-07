'use client';

import { Fragment, useId, type ReactNode } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  GitBranch,
  Lightbulb,
} from 'lucide-react';
import type { RoadmapNodeT, RoadmapStageT } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { LESSON_KIND, type Lang } from '../roadmapUi';
import {
  NGUONG_CHANG_DAI,
  SO_BUOC_MO_SAN,
  dinhSo,
  trangThaiChang,
  type BoChuMotLoTrinhV2,
  type TrangThaiBuoc,
} from './chuMotLoTrinhV2';
import s from './motLoTrinhV2.module.css';

export interface ChangLoTrinhV2Props {
  stage: RoadmapStageT;
  allStageNodes: readonly RoadmapNodeT[];
  lang: Lang;
  c: BoChuMotLoTrinhV2;
  done: ReadonlySet<number>;
  currentId: number | null;
  isFirstStage: boolean;
  isLastStage: boolean;
  isCollapsed: boolean;
  isExpandedLong: boolean;
  isFiltering: boolean;
  onToggleCollapse: (stageNo: number) => void;
  onExpandLong: (stageNo: number) => void;
  onCollapseLong: (stageNo: number) => void;
  onOpenStep: (nodeId: number, trigger: HTMLElement) => void;
  onToggleDone: (nodeId: number) => void;
}

interface HangBuocV2Props {
  n: RoadmapNodeT;
  trangThai: TrangThaiBuoc;
  c: BoChuMotLoTrinhV2;
  hasBottomRail: boolean;
  onOpenStep: (nodeId: number, trigger: HTMLElement) => void;
  onToggleDone: (nodeId: number) => void;
}

function HangBuocV2({
  n,
  trangThai,
  c,
  hasBottomRail,
  onOpenStep,
  onToggleDone,
}: HangBuocV2Props) {
  const baseId = useId();
  const titleId = `${baseId}-t`;
  const stateId = `${baseId}-s`;
  const descId = `${baseId}-d`;

  const isDone = trangThai === 'done';
  const isCurrent = trangThai === 'current';
  const isBranch = n.kind === 'alternative';
  const isInfo = n.kind === 'info';
  const lessons = n.lessons ?? [];
  const tomTat = (n.subtitle || n.description || '').trim();

  const kieuIcons = Array.from(new Set(lessons.map((l) => l.kieu)))
    .slice(0, 3)
    .map((k) => ({
      key: k,
      Icon: (LESSON_KIND[k] ?? LESSON_KIND['bai-doc']).icon,
    }));

  const metaItems: Array<{ key: string; node: ReactNode }> = [];
  if (isCurrent) {
    metaItems.push({
      key: 'current',
      node: <Badge tone="accent">{c.dangHoc}</Badge>,
    });
  }
  if (isBranch) {
    metaItems.push({
      key: 'branch',
      node: (
        <span className="inline-flex items-center gap-1">
          <GitBranch size={12} aria-hidden="true" className="shrink-0" />
          <span>{c.tuyChon}</span>
        </span>
      ),
    });
  } else if (isInfo) {
    metaItems.push({
      key: 'info',
      node: (
        <span className="inline-flex items-center gap-1">
          <Lightbulb size={12} aria-hidden="true" className="shrink-0" />
          <span>{c.khaiNiem}</span>
        </span>
      ),
    });
  }
  if (lessons.length > 0) {
    metaItems.push({
      key: 'lessons',
      node: (
        <span className="inline-flex items-center gap-1">
          {kieuIcons.map(({ key, Icon }) => (
            <Icon key={key} size={12} aria-hidden="true" className="shrink-0 text-ct-text-3" />
          ))}
          <span>{c.baiTrenWeb(lessons.length)}</span>
        </span>
      ),
    });
  } else if (n.hasBody) {
    metaItems.push({
      key: 'reading',
      node: <span>{c.baiDoc}</span>,
    });
  }

  const hienMeta = metaItems.slice(0, 3);
  const coMoTaPhu = Boolean(tomTat) || hienMeta.length > 0;
  const nhanTrangThai = isDone ? c.daXong : isCurrent ? c.dangHoc : c.chuaHoc;
  const baiDau = lessons[0];

  return (
    <li className="relative py-0.5">
      {/* Vertical 1px rail segments passing through the marker centre (x = 20px) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[19.5px] top-0 h-1/2 w-px bg-ct-border"
      />
      {hasBottomRail && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-[19.5px] top-1/2 w-px bg-ct-border"
        />
      )}

      <div
        className={cn(
          'ct-anim flex min-h-[56px] items-center rounded-ct-md pr-1.5 transition-colors duration-[120ms] sm:pr-2.5',
          isCurrent ? 'bg-ct-accent-soft' : 'hover:bg-ct-surface-2',
        )}
      >
        {/* 1. Status marker (40x40 hit area, 22px circle) */}
        <button
          type="button"
          aria-pressed={isDone}
          aria-label={isDone ? c.boDanhDauXong(n.title) : c.danhDauXong(n.title)}
          onClick={() => onToggleDone(n.id)}
          className="ct-focus relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
        >
          <span
            aria-hidden="true"
            className={cn(
              'ct-anim flex h-[22px] w-[22px] items-center justify-center rounded-full transition-colors duration-[120ms]',
              isDone
                ? 'bg-ct-success text-ct-on-accent'
                : isCurrent
                  ? 'border-2 border-ct-accent bg-ct-canvas'
                  : 'border-2 border-ct-border-strong bg-ct-canvas',
            )}
          >
            {isDone ? (
              <Check size={14} strokeWidth={2.5} />
            ) : isCurrent ? (
              <span className="h-2 w-2 rounded-full bg-ct-accent" />
            ) : null}
          </span>
        </button>

        {/* 2. Main button (opens step drawer) */}
        <button
          type="button"
          aria-labelledby={`${titleId} ${stateId}`}
          aria-describedby={coMoTaPhu ? descId : undefined}
          onClick={(e) => onOpenStep(n.id, e.currentTarget)}
          className={cn(
            'ct-focus flex min-w-0 flex-1 items-center rounded-ct-sm py-2 pl-2.5 pr-2 text-left',
            isBranch && 'ml-1 border-l-2 border-dashed border-ct-border-strong pl-3',
          )}
        >
          <span className="min-w-0 flex-1">
            <span
              id={titleId}
              className={cn(
                'block break-words text-ct-body font-medium',
                isDone ? 'text-ct-text-2' : 'text-ct-text',
              )}
            >
              {n.title}
            </span>
            <span id={stateId} className="sr-only">
              {`, ${nhanTrangThai}`}
            </span>

            {coMoTaPhu && (
              <span id={descId} className="block lg:mt-0.5 lg:flex lg:items-baseline lg:gap-3">
                {tomTat && (
                  <span className="mt-0.5 line-clamp-1 text-ct-sm text-ct-text-2 lg:mt-0 lg:min-w-0 lg:flex-1">
                    {tomTat}
                  </span>
                )}
                {hienMeta.length > 0 && (
                  <span className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-ct-caption text-ct-text-3 lg:mt-0 lg:shrink-0 lg:flex-nowrap lg:whitespace-nowrap">
                    {hienMeta.map((item, idx) => (
                      <Fragment key={item.key}>
                        {idx > 0 && <span aria-hidden="true">·</span>}
                        {item.node}
                      </Fragment>
                    ))}
                  </span>
                )}
              </span>
            )}
          </span>

          {!baiDau && (
            <ChevronRight
              size={16}
              aria-hidden="true"
              className="ml-2 shrink-0 text-ct-text-3"
            />
          )}
        </button>

        {/* 3. Direct lesson link (sibling, not nested inside main button) */}
        {baiDau && (
          <Button
            variant="ghost"
            size="sm"
            href={baiDau.href}
            rightIcon={<ArrowRight size={16} />}
            aria-label={c.vaoBaiHocNhan(baiDau.ten)}
            className="ml-1 shrink-0 max-sm:h-10 max-sm:w-10 max-sm:px-0"
          >
            <span className="hidden sm:inline">{c.vaoBai}</span>
          </Button>
        )}
      </div>
    </li>
  );
}

export default function ChangLoTrinhV2({
  stage,
  allStageNodes,
  lang,
  c,
  done,
  currentId,
  isFirstStage,
  isLastStage,
  isCollapsed,
  isExpandedLong,
  isFiltering,
  onToggleCollapse,
  onExpandLong,
  onCollapseLong,
  onOpenStep,
  onToggleDone,
}: ChangLoTrinhV2Props) {
  const panelId = useId();

  const trangThai = trangThaiChang(allStageNodes, done, currentId);
  const soXong = allStageNodes.reduce((acc, n) => acc + (done.has(n.id) ? 1 : 0), 0);
  const tongBuocChang = allStageNodes.length;
  const daXongChang = trangThai === 'done';

  const hienNodes =
    isExpandedLong || stage.nodes.length <= NGUONG_CHANG_DAI
      ? stage.nodes
      : stage.nodes.slice(0, SO_BUOC_MO_SAN);
  const conLai = stage.nodes.length - hienNodes.length;
  const hienThuGon =
    isExpandedLong && !isFiltering && stage.nodes.length > NGUONG_CHANG_DAI && conLai === 0;
  const coChanChang = !isCollapsed && (conLai > 0 || hienThuGon);
  const coDuoiHeader = !isLastStage || (!isCollapsed && hienNodes.length > 0);

  const layTrangThaiBuoc = (id: number): TrangThaiBuoc => {
    if (done.has(id)) return 'done';
    if (currentId !== null && id === currentId) return 'current';
    return 'todo';
  };

  return (
    <li
      id={`chang-${stage.stage}`}
      data-stage={stage.stage}
      className={cn(s.neoChang, 'relative')}
    >
      {/* Stage header with 32px marker centred on the 40px rail column */}
      <div className="relative">
        {!isFirstStage && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[19.5px] top-0 h-1/2 w-px bg-ct-border"
          />
        )}
        {coDuoiHeader && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-[19.5px] top-1/2 w-px bg-ct-border"
          />
        )}

        <h2>
          <button
            type="button"
            aria-expanded={!isCollapsed}
            aria-controls={panelId}
            onClick={() => onToggleCollapse(stage.stage)}
            className="ct-anim ct-focus flex min-h-12 w-full items-center gap-2.5 rounded-ct-md py-2 pr-2.5 text-left transition-colors duration-[120ms] hover:bg-ct-surface-2"
          >
            <span
              aria-hidden="true"
              className="relative z-10 flex w-10 shrink-0 items-center justify-center"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ct-canvas">
                <span
                  className={cn(
                    'flex h-full w-full items-center justify-center rounded-full text-ct-sm font-semibold tabular-nums',
                    trangThai === 'done'
                      ? 'bg-ct-success-bg text-ct-success'
                      : trangThai === 'current'
                        ? 'bg-ct-accent text-ct-on-accent'
                        : 'border border-ct-border-strong text-ct-text-2',
                  )}
                >
                  {trangThai === 'done' ? (
                    <Check size={15} strokeWidth={2.5} />
                  ) : (
                    dinhSo(stage.stage + 1, lang)
                  )}
                </span>
              </span>
            </span>

            <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <span className="min-w-0 break-words font-ct-heading text-ct-h3 font-semibold text-ct-text">
                {stage.stageLabel}
              </span>
              <span
                className={cn(
                  'shrink-0 text-ct-caption tabular-nums',
                  daXongChang ? 'text-ct-success' : 'text-ct-text-3',
                )}
              >
                {daXongChang ? c.daXong : c.buocXongChang(soXong, tongBuocChang)}
              </span>
            </span>

            <ChevronDown
              size={18}
              aria-hidden="true"
              className={cn(
                'ml-1 shrink-0 text-ct-text-3 transition-transform duration-[120ms] motion-reduce:transition-none',
                isCollapsed && '-rotate-90',
              )}
            />
          </button>
        </h2>
      </div>

      {/* Stage steps */}
      {!isCollapsed && (
        <div id={panelId}>
          {hienNodes.length > 0 && (
            <>
              <div aria-hidden="true" className="relative h-1">
                <span className="pointer-events-none absolute inset-y-0 left-[19.5px] w-px bg-ct-border" />
              </div>

              <ol>
                {hienNodes.map((n, idx) => {
                  const laBuocCuoiLoTrinh = isLastStage && idx === hienNodes.length - 1;
                  return (
                    <HangBuocV2
                      key={n.id}
                      n={n}
                      trangThai={layTrangThaiBuoc(n.id)}
                      c={c}
                      hasBottomRail={!laBuocCuoiLoTrinh}
                      onOpenStep={onOpenStep}
                      onToggleDone={onToggleDone}
                    />
                  );
                })}
              </ol>
            </>
          )}

          {coChanChang && (
            <div className="relative pl-12 pt-2">
              {!isLastStage && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-[19.5px] w-px bg-ct-border"
                />
              )}
              {conLai > 0 ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onExpandLong(stage.stage)}
                  className="max-sm:min-h-10"
                >
                  {c.xemThemBuoc(conLai)}
                </Button>
              ) : (
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => onCollapseLong(stage.stage)}
                  className="max-sm:min-h-10"
                >
                  {c.thuGon}
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Gap before next stage, carrying the rail continuously */}
      {!isLastStage && (
        <div aria-hidden="true" className="relative h-6">
          <span className="pointer-events-none absolute inset-y-0 left-[19.5px] w-px bg-ct-border" />
        </div>
      )}
    </li>
  );
}
