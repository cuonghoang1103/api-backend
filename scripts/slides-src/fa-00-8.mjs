/** fa-00-8 — FastAPI 0.8 "Start here (1/2) — What FastAPI is, ASGI vs WSGI, and why AI startups pick it". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-0-8.mjs (dùng chung với video fa2-0-8). */
import { meta, canh } from './_aic-cam/bai/fa2-0-8.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-00-8', code: 'FA 0.8', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Why FastAPI", bai: '0.8', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
