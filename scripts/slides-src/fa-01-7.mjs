/** fa-01-7 — FastAPI 1.7 "Lab 1: the tracking page of Sao Mai Express". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-1-7.mjs (dùng chung với video fa2-1-7). */
import { meta, canh } from './_aic-cam/bai/fa2-1-7.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-01-7', code: 'FA 1.7', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Routing and Pydantic basics", bai: '1.7', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
