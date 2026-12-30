/** sysd-03-6 — System Design in Practice 3.6 "Lab: five bricks for ParcelBay". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/sds2-3-6.mjs (dùng chung với video sds2-3-6). */
import { meta, canh } from './_aic-cam/bai/sds2-3-6.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'sysd-03-6', code: 'SYSD 3.6', title: meta.en, sub: 'System Design in Practice' };
export const slides = lamBo({ khoa: 'System Design in Practice', duong: 'courses/system-design', chuong: "Building blocks and their trade-offs", bai: '3.6', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
