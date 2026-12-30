/** sysd-09-1 — System Design in Practice 9.1 "Ten o’clock: the whole city taps Buy". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/sds2-9-1.mjs (dùng chung với video sds2-9-1). */
import { meta, canh } from './_aic-cam/bai/sds2-9-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'sysd-09-1', code: 'SYSD 9.1', title: meta.en, sub: 'System Design in Practice' };
export const slides = lamBo({ khoa: 'System Design in Practice', duong: 'courses/system-design', chuong: "Ticket booking without double-booking", bai: '9.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
