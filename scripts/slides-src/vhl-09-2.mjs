/** vhl-09-2 — Operating at Scale 9.2 "Alert fatigue at scale: dedup, grouping, routing and alerts that demand action". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-9-2.mjs (dùng chung với video vhl2-9-2). */
import { meta, canh } from './_aic-cam/bai/vhl2-9-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-09-2', code: 'VHL 9.2', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Observability at scale", bai: '9.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
