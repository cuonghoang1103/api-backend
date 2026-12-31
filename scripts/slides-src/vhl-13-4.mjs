/** vhl-13-4 — Operating at Scale 13.4 "Postmortem, operations report and defending your work". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-13-4.mjs (dùng chung với video vhl2-13-4). */
import { meta, canh } from './_aic-cam/bai/vhl2-13-4.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-13-4', code: 'VHL 13.4', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Capstone: LabFlow under load", bai: '13.4', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
