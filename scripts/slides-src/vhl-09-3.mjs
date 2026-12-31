/** vhl-09-3 — Operating at Scale 9.3 "The cost of observability: cardinality, sampling and tiered retention". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-9-3.mjs (dùng chung với video vhl2-9-3). */
import { meta, canh } from './_aic-cam/bai/vhl2-9-3.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-09-3', code: 'VHL 9.3', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Observability at scale", bai: '9.3', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
