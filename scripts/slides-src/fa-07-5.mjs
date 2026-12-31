/** fa-07-5 — FastAPI 7.5 "WebSockets in FastAPI: two-way streaming, connection management and when SSE is enough". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-7-5.mjs (dùng chung với video fa2-7-5). */
import { meta, canh } from './_aic-cam/bai/fa2-7-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-07-5', code: 'FA 7.5', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Streaming for AI responses", bai: '7.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
