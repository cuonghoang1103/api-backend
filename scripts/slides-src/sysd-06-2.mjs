/** sysd-06-2 — System Design in Practice 6.2 "Storing the feed in Redis". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/sds2-6-2.mjs (dùng chung với video sds2-6-2). */
import { meta, canh } from './_aic-cam/bai/sds2-6-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'sysd-06-2', code: 'SYSD 6.2', title: meta.en, sub: 'System Design in Practice' };
export const slides = lamBo({ khoa: 'System Design in Practice', duong: 'courses/system-design', chuong: "News feed and notifications", bai: '6.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
