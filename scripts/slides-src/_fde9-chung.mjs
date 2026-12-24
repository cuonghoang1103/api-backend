/** _fde9-chung.mjs — phần dùng chung cho các deck FDE Chương 9 (làm việc với người). Output lấy từ _ma.mjs. */
export { c, C, D, G, so, soDo, T, V, X } from './_fde5-chung.mjs';
export { out } from './_fde8-chung.mjs';
export const CH9 = ['Chapter 9 — With people', 'Chương 9 — Làm việc với người'];
/** Một mảnh lời thoại dài xếp dọc: ds = [[ai, lời]] */
export const thoai = (ds, fs = 21) => `<div style="font-size:${fs}px;line-height:1.55;padding:4px 10px">${ds.map(([a, b]) => `<b>${a}:</b> ${b}`).join('<br>')}</div>`;
