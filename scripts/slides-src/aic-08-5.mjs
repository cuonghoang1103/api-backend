/** aic-08-5 — Coding with AI 8.5 "Team rules: who asks, who approves". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-8-5.mjs (dùng chung với video aic-8-5). */
import { meta, canh } from './_aic-cam/bai/aic-8-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-08-5', code: 'AIC 8.5', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Measuring, cost and safety", bai: '8.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
