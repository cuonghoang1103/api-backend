/** vhl-12-2 — Operating at Scale 12.2 "CrowdStrike, July 2024: one content file, millions of Windows machines and staged rollout for data". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-12-2.mjs (dùng chung với video vhl2-12-2). */
import { meta, canh } from './_aic-cam/bai/vhl2-12-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-12-2', code: 'VHL 12.2', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Learning from real outages", bai: '12.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
