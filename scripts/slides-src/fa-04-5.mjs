/** fa-04-5 — FastAPI 4.5 "Two people press at the same moment". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-4-5.mjs (dùng chung với video fa2-4-5). */
import { meta, canh } from './_aic-cam/bai/fa2-4-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-04-5', code: 'FA 4.5', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Databases with SQLModel", bai: '4.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
