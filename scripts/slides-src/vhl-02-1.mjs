/** vhl-02-1 — Operating at Scale 2.1 "Forecasting load from real data: seasons, growth, peak-to-average". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-2-1.mjs (dùng chung với video vhl2-2-1). */
import { meta, canh } from './_aic-cam/bai/vhl2-2-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-02-1', code: 'VHL 2.1', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Capacity planning and cost", bai: '2.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
