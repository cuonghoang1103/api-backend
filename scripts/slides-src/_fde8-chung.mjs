/** _fde8-chung.mjs — phần dùng chung cho các deck FDE Chương 8 (DevOps ở chỗ khách). Số lấy từ _so.mjs, output từ _ma.mjs. */
import { OUT } from '../../content/courses/forward-deployed-engineer/_ma.mjs';
export { c, C, D, G, so, soDo, T, V, X } from './_fde5-chung.mjs';
export { cot } from './_fde7-chung.mjs';
export const CH8 = ['Chapter 8 — At the customer', 'Chương 8 — DevOps ở chỗ khách'];
/** out('8_cai', từ, đến) : output thật, cắt theo dòng (đếm từ 1). */
export const out = (k, a = 1, b) => { if (!OUT[k]) throw new Error(`_ma.mjs không có ${k}`); return OUT[k].trimEnd().split('\n').slice(a - 1, b).join('\n'); };
