/** aic-12-1 — Coding with AI 12.1 "What lasts, what moves". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-12-1.mjs (dùng chung với video aic-12-1). */
import { meta, canh } from './_aic-cam/bai/aic-12-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-12-1', code: 'AIC 12.1', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Staying up to date", bai: '12.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
