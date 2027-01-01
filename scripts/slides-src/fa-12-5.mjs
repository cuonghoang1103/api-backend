/** fa-12-5 — FastAPI 12.5 "Lab: somebody attacks your project". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-12-5.mjs (dùng chung với video fa2-12-5). */
import { meta, canh } from './_aic-cam/bai/fa2-12-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-12-5', code: 'FA 12.5', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Attack your own API", bai: '12.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
