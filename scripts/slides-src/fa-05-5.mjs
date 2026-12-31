/** fa-05-5 — FastAPI 5.5 "Broken object-level authorization (BOLA/IDOR)". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-5-5.mjs (dùng chung với video fa2-5-5). */
import { meta, canh } from './_aic-cam/bai/fa2-5-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-05-5', code: 'FA 5.5', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Authentication", bai: '5.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
