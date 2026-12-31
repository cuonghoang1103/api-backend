/** fa-06-1 — FastAPI 6.1 "BackgroundTasks built into FastAPI". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/fa2-6-1.mjs (dùng chung với video fa2-6-1). */
import { meta, canh } from './_aic-cam/bai/fa2-6-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'fa-06-1', code: 'FA 6.1', title: meta.en, sub: 'FastAPI' };
export const slides = lamBo({ khoa: 'FastAPI', duong: 'courses/fastapi', chuong: "Background tasks and jobs", bai: '6.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
