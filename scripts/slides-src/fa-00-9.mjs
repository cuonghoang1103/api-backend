/** fa-00-9 — FastAPI 0.9 "Start here (2/2) — APIs without validation, and how to study this course". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-0-9.mjs (dùng chung với video fa2-0-9). */
import { meta, canh } from './_aic-cam/bai/fa2-0-9.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-00-9', code: 'FA 0.9', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Why FastAPI", bai: '0.9', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
