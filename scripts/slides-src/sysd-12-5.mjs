/** sysd-12-5 — System Design in Practice 12.5 "Lab: rebuild FleetGrid while it is open". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/sds2-12-5.mjs (dùng chung với video sds2-12-5). */
import { meta, canh } from './_aic-cam/bai/sds2-12-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'sysd-12-5', code: 'SYSD 12.5', title: meta.en, sub: 'System Design in Practice' };
export const slides = lamBo({ khoa: 'System Design in Practice', duong: 'courses/system-design', chuong: "Design docs, reviews and evolving architecture", bai: '12.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
