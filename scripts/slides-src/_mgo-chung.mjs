/**
 * _mgo-chung.mjs — khuôn slide khoá /courses/mongodb (deck mgo-NN-M, 29/11/2026) = khuôn chuẩn PostgreSQL qua `_sb-chung.mjs`
 * (cùng bộ thành phần hub/layers/icards/bang/cot; chỉ đổi mặc định môn + bộ hàm mã mongosh/JS). KHÔNG sửa `_pg-chung.mjs` / `_render-slides.mjs`.
 *   import { lamDeck, mongosh, js, json, term, runMongo, tbl, bang, two, cot, box, steps, cards, icards, hub, layers, flow, kw, vsd, c } from './_mgo-chung.mjs';
 */
import { taoKhuon, js } from './_sb-chung.mjs';
export * from './_sb-chung.mjs';

const K = taoKhuon({ khoa: 'MongoDB', duong: 'courses/mongodb', bieuTuong: '🍃', termTitle: 'terminal · mongosh · MongoDB 8.0' });
export const lamDeck = K.lamDeck;
export const term = K.term;
/** Lệnh mongosh (cú pháp JavaScript). */
export const mongosh = (src, o = {}) => js(src, o);
/** Lệnh mongosh + kết quả thật ngay dưới. */
export const runMongo = (src, out, o = {}) => `${js(src, { sm: o.sm ?? true, hl: o.hl })}${term(out, { sm: o.sm ?? true, hl: o.hlOut, title: o.title })}`;
