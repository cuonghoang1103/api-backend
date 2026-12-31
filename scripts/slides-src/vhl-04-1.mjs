/** vhl-04-1 — Operating at Scale 4.1 "What just changed?". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-4-1.mjs (dùng chung với video vhl2-4-1). */
import { meta, canh } from './_aic-cam/bai/vhl2-4-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-04-1', code: 'VHL 4.1', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Safe change", bai: '4.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
