/** aic-01-2 — Coding with AI 1.2 "A memory file for your project". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-1-2.mjs (dùng chung với video aic-1-2). */
import { meta, canh } from './_aic-cam/bai/aic-1-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-01-2', code: 'AIC 1.2', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Working with an agent", bai: '1.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
