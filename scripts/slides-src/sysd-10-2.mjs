/** sysd-10-2 — System Design in Practice 10.2 "Recommendations: cook at night, serve by day". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/sds2-10-2.mjs (dùng chung với video sds2-10-2). */
import { meta, canh } from './_aic-cam/bai/sds2-10-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'sysd-10-2', code: 'SYSD 10.2', title: meta.en, sub: 'System Design in Practice' };
export const slides = lamBo({ khoa: 'System Design in Practice', duong: 'courses/system-design', chuong: "Search, recommendations and leaderboards", bai: '10.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
