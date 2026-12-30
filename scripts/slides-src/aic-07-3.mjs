/** aic-07-3 — Coding with AI 7.3 "Ask about the project, get real quotes". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-7-3.mjs (dùng chung với video aic-7-3). */
import { meta, canh } from './_aic-cam/bai/aic-7-3.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-07-3', code: 'AIC 7.3', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Context: finding the right code", bai: '7.3', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
