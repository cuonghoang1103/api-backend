/** vhl-02-4 — Operating at Scale 2.4 "Cost per user: unit economics, the hidden bills and cutting cost without cutting reliability". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-2-4.mjs (dùng chung với video vhl2-2-4). */
import { meta, canh } from './_aic-cam/bai/vhl2-2-4.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-02-4', code: 'VHL 2.4', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Capacity planning and cost", bai: '2.4', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
