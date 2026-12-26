/**
 * Phần "làm từng bước" của các bài thực hành FER202 (26/12/2026). FER202.mjs nối vào cuối bài có slug tương ứng.
 * -1: Exercise 1–11 · -2: Exercise 16–27 · -3: bài 0.x, tổng kết, trang PE/FE · mã: thucHanh-ma.mjs · khung: _thucHanh.mjs
 */
import a from './thucHanh-1.mjs';
import b from './thucHanh-2.mjs';
import c from './thucHanh-3.mjs';

export { boSung } from './_thucHanh.mjs';
export const thucHanh = { ...a, ...b, ...c };
