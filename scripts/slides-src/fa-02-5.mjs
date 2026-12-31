/** fa-02-5 — FastAPI 2.5 "Lab 2: the change form of a parcel". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-2-5.mjs (dùng chung với video fa2-2-5). */
import { meta, canh } from './_aic-cam/bai/fa2-2-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-02-5', code: 'FA 2.5', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Pydantic v2 in depth", bai: '2.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
