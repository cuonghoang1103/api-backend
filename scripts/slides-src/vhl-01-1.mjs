/** vhl-01-1 — Operating at Scale 1.1 "99.9% vs 99.99% vs 99.999%: minutes, money and what each nine demands". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-1-1.mjs (dùng chung với video vhl2-1-1). */
import { meta, canh } from './_aic-cam/bai/vhl2-1-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-01-1', code: 'VHL 1.1', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "SLIs, SLOs and error budgets", bai: '1.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
