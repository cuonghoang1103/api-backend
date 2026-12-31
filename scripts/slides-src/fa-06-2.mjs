/** fa-06-2 — FastAPI 6.2 "When you need a real queue". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-6-2.mjs (dùng chung với video fa2-6-2). */
import { meta, canh } from './_aic-cam/bai/fa2-6-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-06-2', code: 'FA 6.2', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Background tasks and jobs", bai: '6.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
