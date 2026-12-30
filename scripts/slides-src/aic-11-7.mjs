/** aic-11-7 — Coding with AI 11.7 "Lab: one task, two heads". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-11-7.mjs (dùng chung với video aic-11-7). */
import { meta, canh } from './_aic-cam/bai/aic-11-7.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-11-7', code: 'AIC 11.7', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Other tools, and when you need none", bai: '11.7', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
