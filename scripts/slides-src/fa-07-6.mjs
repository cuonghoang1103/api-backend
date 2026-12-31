/** fa-07-6 — FastAPI 7.6 "Lab 7: a stream that survives a broken connection". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-7-6.mjs (dùng chung với video fa2-7-6). */
import { meta, canh } from './_aic-cam/bai/fa2-7-6.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-07-6', code: 'FA 7.6', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Streaming for AI responses", bai: '7.6', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
