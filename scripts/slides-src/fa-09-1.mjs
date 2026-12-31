/** fa-09-1 — FastAPI 9.1 "TestClient basics". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-9-1.mjs (dùng chung với video fa2-9-1). */
import { meta, canh } from './_aic-cam/bai/fa2-9-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-09-1', code: 'FA 9.1', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Testing FastAPI", bai: '9.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
