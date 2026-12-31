/** fa-05-6 — FastAPI 5.6 "Lab 5: the matrix of who may do what". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-5-6.mjs (dùng chung với video fa2-5-6). */
import { meta, canh } from './_aic-cam/bai/fa2-5-6.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-05-6', code: 'FA 5.6', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Authentication", bai: '5.6', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
