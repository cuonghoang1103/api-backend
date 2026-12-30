/** aic-03-1 — Coding with AI 3.1 "AI as a tutor, not a ghostwriter". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-3-1.mjs (dùng chung với video aic-3-1). */
import { meta, canh } from './_aic-cam/bai/aic-3-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-03-1', code: 'AIC 3.1', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Learning faster with AI", bai: '3.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
