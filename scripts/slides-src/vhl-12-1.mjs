/** vhl-12-1 — Operating at Scale 12.1 "Meta, October 2021: a backbone command, DNS that withdrew itself, and out-of-band access". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-12-1.mjs (dùng chung với video vhl2-12-1). */
import { meta, canh } from './_aic-cam/bai/vhl2-12-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-12-1', code: 'VHL 12.1', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Learning from real outages", bai: '12.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
