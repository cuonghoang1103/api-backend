/**
 * _nst-chung.mjs — khuôn slide khoá /courses/nestjs (deck nst-NN-M, 29/11/2026) = khuôn chuẩn PostgreSQL qua `_sb-chung.mjs`
 * (cùng bộ thành phần hub/layers/icards/bang/cot; chỉ đổi mặc định môn). KHÔNG sửa `_pg-chung.mjs` / `_render-slides.mjs`.
 *   import { lamDeck, ts, js, json, term, runTs, tbl, bang, two, cot, box, steps, cards, icards, hub, layers, flow, kw, vsd, c } from './_nst-chung.mjs';
 */
import { taoKhuon, ts } from './_sb-chung.mjs';
export * from './_sb-chung.mjs';

const K = taoKhuon({ khoa: 'NestJS', duong: 'courses/nestjs', bieuTuong: '🪺', termTitle: 'terminal · Node 22 · Nest 12' });
export const lamDeck = K.lamDeck;
export const term = K.term;
/** Mã TypeScript + output thật ngay dưới. */
export const runTs = (src, out, o = {}) => `${ts(src, { sm: o.sm ?? true, hl: o.hl })}${term(out, { sm: o.sm ?? true, hl: o.hlOut, title: o.title })}`;
