/** fa-11-1 — FastAPI 11.1 "Designing a chat API". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-11-1.mjs (dùng chung với video fa2-11-1). */
import { meta, canh } from './_aic-cam/bai/fa2-11-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-11-1', code: 'FA 11.1', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Capstone: a streaming AI API", bai: '11.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
