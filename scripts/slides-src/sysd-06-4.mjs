/** sysd-06-4 — System Design in Practice 6.4 "The notification system". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/sds2-6-4.mjs (dùng chung với video sds2-6-4). */
import { meta, canh } from './_aic-cam/bai/sds2-6-4.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'sysd-06-4', code: 'SYSD 6.4', title: meta.en, sub: 'System Design in Practice' };
export const slides = lamBo({ khoa: 'System Design in Practice', duong: 'courses/system-design', chuong: "News feed and notifications", bai: '6.4', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
