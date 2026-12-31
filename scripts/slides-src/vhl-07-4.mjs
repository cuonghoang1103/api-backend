/** vhl-07-4 — Operating at Scale 7.4 "Least privilege and audit logs: database roles, break-glass access and tamper-evident trails". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-7-4.mjs (dùng chung với video vhl2-7-4). */
import { meta, canh } from './_aic-cam/bai/vhl2-7-4.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-07-4', code: 'VHL 7.4', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Data protection and privacy", bai: '7.4', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
