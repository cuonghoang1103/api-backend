/** vhl-04-2 — Operating at Scale 4.2 "Where is the last page?". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-4-2.mjs (dùng chung với video vhl2-4-2). */
import { meta, canh } from './_aic-cam/bai/vhl2-4-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-04-2', code: 'VHL 4.2', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Safe change", bai: '4.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
