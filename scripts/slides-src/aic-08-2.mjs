/** aic-08-2 — Coding with AI 8.2 "What it costs, and how to save". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-8-2.mjs (dùng chung với video aic-8-2). */
import { meta, canh } from './_aic-cam/bai/aic-8-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-08-2', code: 'AIC 8.2', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Measuring, cost and safety", bai: '8.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
