/** vhl-06-1 — Operating at Scale 6.1 "RPO and RTO at scale: how long does restoring a terabyte really take?". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-6-1.mjs (dùng chung với video vhl2-6-1). */
import { meta, canh } from './_aic-cam/bai/vhl2-6-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-06-1', code: 'VHL 6.1', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Backups and disaster recovery", bai: '6.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
