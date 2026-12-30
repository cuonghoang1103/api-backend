/** sysd-00-3 — System Design in Practice 0.3 "Lab 0: rescue the UniPrint design". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/sds2-0-3.mjs (dùng chung với video sds2-0-3). */
import { meta, canh } from './_aic-cam/bai/sds2-0-3.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'sysd-00-3', code: 'SYSD 0.3', title: meta.en, sub: 'System Design in Practice' };
export const slides = lamBo({ khoa: 'System Design in Practice', duong: 'courses/system-design', chuong: "What system design really is", bai: '0.3', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
