/** fa-02-4 — FastAPI 2.4 "Serialization: model_dump, aliases, computed fields". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-2-4.mjs (dùng chung với video fa2-2-4). */
import { meta, canh } from './_aic-cam/bai/fa2-2-4.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-02-4', code: 'FA 2.4', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Pydantic v2 in depth", bai: '2.4', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
