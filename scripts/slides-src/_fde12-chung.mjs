/** _fde12-chung.mjs — phần dùng chung cho các deck FDE Chương 12 (phỏng vấn, dự án cuối). Output lấy từ _ma.mjs, số từ _so.mjs. */
import { SO } from '../../content/courses/forward-deployed-engineer/_so.mjs';
export { c, cot, out, soDo, thoai } from './_fde10-chung.mjs';
export const CH12 = ['Chapter 12 — Getting the job', 'Chương 12 — Xin việc'];
/** Số trong _so.mjs: n('t_dem_b') theo tiếng Anh, n('t_dem_b', false) theo tiếng Việt (dấu phẩy). */
export const n = (k, en = true) => { if (SO[k] === undefined) throw new Error(`_so.mjs không có ${k}`); return en ? String(SO[k]) : String(SO[k]).replace('.', ','); };
