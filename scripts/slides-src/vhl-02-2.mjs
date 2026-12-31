/** vhl-02-2 — Operating at Scale 2.2 "Measuring one node’s capacity, headroom, N+1 and the breaking point". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-2-2.mjs (dùng chung với video vhl2-2-2). */
import { meta, canh } from './_aic-cam/bai/vhl2-2-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-02-2', code: 'VHL 2.2', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Capacity planning and cost", bai: '2.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
