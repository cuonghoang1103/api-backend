/** sysd-00-9 — System Design in Practice 0.9 "What you can do after this course". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/sds2-0-9.mjs (dùng chung với video sds2-0-9). */
import { meta, canh } from './_aic-cam/bai/sds2-0-9.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'sysd-00-9', code: 'SYSD 0.9', title: meta.en, sub: 'System Design in Practice' };
export const slides = lamBo({ khoa: 'System Design in Practice', duong: 'courses/system-design', chuong: "What system design really is", bai: '0.9', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
