/** fa-14-1 — FastAPI 14.1 "Twenty interview questions". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-14-1.mjs (dùng chung với video fa2-14-1). */
import { meta, canh } from './_aic-cam/bai/fa2-14-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-14-1', code: 'FA 14.1', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "The end, and the interview", bai: '14.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
