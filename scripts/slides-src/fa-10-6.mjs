/** fa-10-6 — FastAPI 10.6 "Zero-downtime releases". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-10-6.mjs (dùng chung với video fa2-10-6). */
import { meta, canh } from './_aic-cam/bai/fa2-10-6.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-10-6', code: 'FA 10.6', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Docker and deployment", bai: '10.6', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
