/** aic-02-5 — Coding with AI 2.5 "Understand it well enough to explain it". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-2-5.mjs (dùng chung với video aic-2-5). */
import { meta, canh } from './_aic-cam/bai/aic-2-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-02-5', code: 'AIC 2.5', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Checking AI code", bai: '2.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
