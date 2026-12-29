'use client';

/**
 * Bài trắc nghiệm (khối `mcq`): trạng thái + chấm điểm, tách khỏi phần vẽ (22/12/2026) để một khoá có thể vẽ theo kiểu
 * riêng (khoá tiếng Nhật: cổng soát vé) mà cách chấm, lúc báo điểm và bài làm được nhớ vẫn là MỘT.
 */
import { createContext, useContext, useState, type ComponentType } from 'react';
import { baoHoc } from '../cuongmini/gan/baoHoc';
import type { Block } from './types';
import { useBanNho } from './nhoBaiLam';
import { useTutor } from './tutorContext';

export type KhoiMcq = Extract<Block, { t: 'mcq' }>;

/** Đúng mấy câu, và điểm phần trăm — null khi chưa làm hết (điểm dở dang không nói lên gì nên không báo). */
export function chamMcq(items: readonly { correct: number }[], pick: Readonly<Record<number, number>>): { dung: number; diem: number | null } {
  const dung = items.filter((it, k) => pick[k] === it.correct).length;
  return { dung, diem: Object.keys(pick).length === items.length ? Math.round((dung / items.length) * 100) : null };
}

export function useTracNghiem(b: KhoiMcq) {
  const tutor = useTutor();
  const { cu, nho } = useBanNho<{ pick: Record<number, number> }>(b.id, b.items);
  const [pick, setPick] = useState<Record<number, number>>(cu.pick ?? {});
  nho({ pick }, !Object.keys(pick).length);
  const choose = (i: number, j: number) => {
    const next = { ...pick, [i]: j };
    setPick(next);
    const { diem } = chamMcq(b.items, next);
    if (diem !== null) tutor.report(b.id, diem);
    if (diem !== null && b.items.length >= 4 && diem >= 50) baoHoc('xong', { diem: diem / 100 }); else baoHoc(j === b.items[i].correct ? 'dung' : 'sai', { cau: `${b.id}-${i}` });
  };
  return { pick, choose, done: Object.keys(pick).length, score: chamMcq(b.items, pick).dung, lamLai: () => setPick({}) };
}

/** Cách vẽ trắc nghiệm riêng của khoá đang mở (CoursePage › `tracNghiem`). null ⇒ danh sách chung. */
export const TracNghiemCtx = createContext<ComponentType<{ b: KhoiMcq }> | null>(null);
export const useKieuTracNghiem = () => useContext(TracNghiemCtx);
