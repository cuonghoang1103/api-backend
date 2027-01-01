/** fa-10-2 — FastAPI 10.2 "A production Dockerfile". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-10-2.mjs (dùng chung với video fa2-10-2). */
import { meta, canh } from './_aic-cam/bai/fa2-10-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-10-2', code: 'FA 10.2', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Docker and deployment", bai: '10.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
