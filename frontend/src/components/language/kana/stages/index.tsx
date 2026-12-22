'use client';
/**
 * Stage registry: metadata (number, name, description, icon, accent) and the
 * component that renders each of the 9 kana stages.
 */
import React from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ListChecks,
  Shuffle,
  Grid2x2,
  Keyboard,
  Type,
  AlignLeft,
  Ear,
  PenLine,
  Brush,
} from 'lucide-react';
import type { StageProps, StageType } from '../types';
import { MultipleChoiceStage, ReversedChoiceStage, FindPairStage } from './ChoiceStages';
import { WriteAnswerStage, WriteWordStage, WriteTextStage, ListenStage } from './WriteStages';
import { StrokeOrderStage, DrawKanaStage } from './DrawStages';
import type { CHU_CHU_CAI } from '@/app/language/chu/chuCai';

/** Khoá trỏ tới một câu thường (không phải câu có tham số). */
type ChuCai = (typeof CHU_CHU_CAI)['vi'];
type KhoaChu = { [K in keyof ChuCai]: ChuCai[K] extends string ? K : never }[keyof ChuCai];

export type Accent = 'violet' | 'cyan' | 'green' | 'orange' | 'red' | 'fuchsia';

export interface StageMeta {
  n: number;
  /** Khoá chữ trong CHU_CHU_CAI. */
  name: KhoaChu;
  desc: KhoaChu;
  icon: LucideIcon;
  accent: Accent;
  component: React.ComponentType<StageProps>;
}

export const STAGE_META: Record<StageType, StageMeta> = {
  choice: { n: 1, name: 'bTracNghiem', desc: 'bTracNghiemMo', icon: ListChecks, accent: 'violet', component: MultipleChoiceStage },
  reverse: { n: 2, name: 'bDao', desc: 'bDaoMo', icon: Shuffle, accent: 'cyan', component: ReversedChoiceStage },
  pair: { n: 3, name: 'bCap', desc: 'bCapMo', icon: Grid2x2, accent: 'green', component: FindPairStage },
  write: { n: 4, name: 'bVietDa', desc: 'bVietDaMo', icon: Keyboard, accent: 'orange', component: WriteAnswerStage },
  writeWord: { n: 5, name: 'bVietTu', desc: 'bVietTuMo', icon: Type, accent: 'fuchsia', component: WriteWordStage },
  writeText: { n: 6, name: 'bVietDoan', desc: 'bVietDoanMo', icon: AlignLeft, accent: 'violet', component: WriteTextStage },
  listen: { n: 7, name: 'nghe', desc: 'bNgheMo', icon: Ear, accent: 'cyan', component: ListenStage },
  stroke: { n: 8, name: 'bTapViet', desc: 'bTapVietMo', icon: PenLine, accent: 'green', component: StrokeOrderStage },
  draw: { n: 9, name: 'bVe', desc: 'bVeMo', icon: Brush, accent: 'orange', component: DrawKanaStage },
};

/** Ordered list (stage 1 → 9). */
export const STAGE_ORDER: StageType[] = (Object.keys(STAGE_META) as StageType[]).sort(
  (a, b) => STAGE_META[a].n - STAGE_META[b].n,
);

export const ACCENT_TEXT: Record<Accent, string> = {
  violet: 'text-ao-nhan',
  cyan: 'text-ao-phu',
  green: 'text-ao-dung',
  orange: 'text-ao-cam',
  red: 'text-ao-sai',
  fuchsia: 'text-ao-nhan',
};

export function StageRenderer({ stage, ...props }: { stage: StageType } & StageProps) {
  const Comp = STAGE_META[stage].component;
  return <Comp {...props} />;
}
