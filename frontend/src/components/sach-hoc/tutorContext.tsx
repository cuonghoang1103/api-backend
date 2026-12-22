'use client';

import { createContext, useContext } from 'react';

export type TutorAsk = {
  /** Chữ hiện trên bong bóng câu hỏi trong khung gia sư. */
  label: string;
  /** Ý đặt sẵn của backend (giang | huongdan | vidu | kiemtra | nghia | ...). */
  y?: string;
  cauHoi?: string;
  /** Phần đang hỏi — mặc định là tên bài hoặc chữ người học đang bôi đen. */
  chu?: string;
};

/**
 * Những gì một khối bài học cần từ trang: hỏi gia sư, và báo điểm một bài
 * tập vừa làm (để tổng quan buổi + tiến độ đồng bộ giữa laptop và iPad).
 */
export const TutorCtx = createContext<{
  ask: (a: TutorAsk) => void;
  report: (quizId: string, pct: number) => void;
}>({ ask: () => {}, report: () => {} });
export const useTutor = () => useContext(TutorCtx);

/** Khoá đang mở — để các khối tra từ vựng của ĐÚNG khoá (ô 💡 Gợi ý), v.v. */
import type { Course } from './course';
export const CourseCtx = createContext<Course | null>(null);
export const useCourse = () => useContext(CourseCtx);

/** true = khối đang nằm trong vỏ trang bài mới (components/sach-hoc/vo): bài nghe hiện thanh tiến độ và lời thoại sáng theo tiếng. */
export const VoMoiCtx = createContext(false);
