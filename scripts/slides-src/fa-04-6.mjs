/** fa-04-6 — FastAPI 4.6 "Lab 4: the parcels on PostgreSQL". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-4-6.mjs (dùng chung với video fa2-4-6). */
import { meta, canh } from './_aic-cam/bai/fa2-4-6.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-04-6', code: 'FA 4.6', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Databases with SQLModel", bai: '4.6', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
