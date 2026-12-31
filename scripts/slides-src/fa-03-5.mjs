/** fa-03-5 — FastAPI 3.5 "Lab 3: one session per request, always closed". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-3-5.mjs (dùng chung với video fa2-3-5). */
import { meta, canh } from './_aic-cam/bai/fa2-3-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-03-5', code: 'FA 3.5', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Dependency injection", bai: '3.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
