/** vhl-07-6 — Operating at Scale 7.6 "Retention, deletion and anonymisation: logs, backups and test environments". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-7-6.mjs (dùng chung với video vhl2-7-6). */
import { meta, canh } from './_aic-cam/bai/vhl2-7-6.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-07-6', code: 'VHL 7.6', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Data protection and privacy", bai: '7.6', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
