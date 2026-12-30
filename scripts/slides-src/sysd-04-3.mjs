/** sysd-04-3 — System Design in Practice 4.3 "Fast redirects, everywhere". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/sds2-4-3.mjs (dùng chung với video sds2-4-3). */
import { meta, canh } from './_aic-cam/bai/sds2-4-3.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'sysd-04-3', code: 'SYSD 4.3', title: meta.en, sub: 'System Design in Practice' };
export const slides = lamBo({ khoa: 'System Design in Practice', duong: 'courses/system-design', chuong: "URL shortener at scale", bai: '4.3', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
