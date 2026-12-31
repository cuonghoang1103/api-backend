/** vhl-12-5 — Operating at Scale 12.5 "Discord’s message-store migration done right, and Ticketmaster’s 2022 peak". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-12-5.mjs (dùng chung với video vhl2-12-5). */
import { meta, canh } from './_aic-cam/bai/vhl2-12-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-12-5', code: 'VHL 12.5', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Learning from real outages", bai: '12.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
