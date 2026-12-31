/** vhl-11-1 — Operating at Scale 11.1 "Chaos principles at scale: steady state, hypotheses and blast radius". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-11-1.mjs (dùng chung với video vhl2-11-1). */
import { meta, canh } from './_aic-cam/bai/vhl2-11-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-11-1', code: 'VHL 11.1', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Chaos and resilience testing", bai: '11.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
