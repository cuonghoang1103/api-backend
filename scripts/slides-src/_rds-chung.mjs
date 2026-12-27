/**
 * _rds-chung.mjs — khuôn slide khoá /courses/redis (deck rds-NN-M, 29/11/2026) = khuôn chuẩn PostgreSQL qua `_sb-chung.mjs`
 * (cùng bộ thành phần hub/layers/icards/bang/cot; chỉ đổi mặc định môn + bộ hàm mã redis-cli/Lua/JS). KHÔNG sửa `_pg-chung.mjs` / `_render-slides.mjs`.
 *   import { lamDeck, redisCli, lua, js, json, term, runRedis, tbl, bang, two, cot, box, steps, cards, icards, hub, layers, flow, kw, vsd, c } from './_rds-chung.mjs';
 */
import { taoKhuon, sql } from './_sb-chung.mjs';
export * from './_sb-chung.mjs';

const K = taoKhuon({ khoa: 'Redis', duong: 'courses/redis', bieuTuong: '🧱', termTitle: 'terminal · redis-cli · Redis 8' });
export const lamDeck = K.lamDeck;
export const term = K.term;
/** Lệnh redis-cli (tô màu kiểu shell). */
export const redisCli = (src, o = {}) => sql(src, { lang: 'bash', ...o });
/** Script Lua (EVAL / Functions). */
export const lua = (src, o = {}) => sql(src, { lang: 'lua', ...o });
/** Lệnh redis-cli + kết quả thật ngay dưới. */
export const runRedis = (src, out, o = {}) => `${redisCli(src, { sm: o.sm ?? true, hl: o.hl })}${term(out, { sm: o.sm ?? true, hl: o.hlOut, title: o.title })}`;
