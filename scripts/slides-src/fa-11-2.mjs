/** fa-11-2 — FastAPI 11.2 "Streaming while saving". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-11-2.mjs (dùng chung với video fa2-11-2). */
import { meta, canh } from './_aic-cam/bai/fa2-11-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-11-2', code: 'FA 11.2', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Capstone: a streaming AI API", bai: '11.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
