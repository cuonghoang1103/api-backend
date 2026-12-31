/** vhl-03-5 — Operating at Scale 3.5 "Feature flags and kill switches in operations". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-3-5.mjs (dùng chung với video vhl2-3-5). */
import { meta, canh } from './_aic-cam/bai/vhl2-3-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-03-5', code: 'VHL 3.5', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Surviving the peak", bai: '3.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
