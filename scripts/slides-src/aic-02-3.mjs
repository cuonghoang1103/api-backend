/** aic-02-3 — Coding with AI 2.3 "Made-up APIs, packages and facts". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-2-3.mjs (dùng chung với video aic-2-3). */
import { meta, canh } from './_aic-cam/bai/aic-2-3.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-02-3', code: 'AIC 2.3', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Checking AI code", bai: '2.3', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
