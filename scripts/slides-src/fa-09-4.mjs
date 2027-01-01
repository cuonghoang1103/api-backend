/** fa-09-4 — FastAPI 9.4 "Testing a streaming endpoint". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-9-4.mjs (dùng chung với video fa2-9-4). */
import { meta, canh } from './_aic-cam/bai/fa2-9-4.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-09-4', code: 'FA 9.4', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Testing FastAPI", bai: '9.4', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
