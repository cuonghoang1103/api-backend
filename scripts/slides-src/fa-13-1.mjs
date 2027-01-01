/** fa-13-1 — FastAPI 13.1 "Measure it properly". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-13-1.mjs (dùng chung với video fa2-13-1). */
import { meta, canh } from './_aic-cam/bai/fa2-13-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-13-1', code: 'FA 13.1', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Under load", bai: '13.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
