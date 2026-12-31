/** fa-01-3 — FastAPI 1.3 "Response models and serialization". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-1-3.mjs (dùng chung với video fa2-1-3). */
import { meta, canh } from './_aic-cam/bai/fa2-1-3.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-01-3', code: 'FA 1.3', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Routing and Pydantic basics", bai: '1.3', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
